const Expense = require('../models/Expense');
const ApprovalRule = require('../models/ApprovalRule');
const User = require('../models/User');

class ApprovalService {
  async processApprovalWorkflow(expense, companyId) {
    try {
      // Find applicable approval rules
      const rules = await this.findApplicableRules(expense, companyId);
      
      if (rules.length === 0) {
        // No rules found, use default workflow
        await this.createDefaultWorkflow(expense);
      } else {
        // Apply the highest priority rule
        const rule = rules[0];
        await this.applyRule(expense, rule);
      }

      await expense.save();
    } catch (error) {
      console.error('Error processing approval workflow:', error);
      throw error;
    }
  }

  async findApplicableRules(expense, companyId) {
    const query = {
      company: companyId,
      isActive: true,
      $or: [
        // No conditions (catch-all rule)
        { 
          'conditions.amountRange': { $exists: false },
          'conditions.categories': { $exists: false },
          'conditions.departments': { $exists: false },
          'conditions.roles': { $exists: false }
        },
        // Amount range matches
        {
          'conditions.amountRange.min': { $lte: expense.amount },
          'conditions.amountRange.max': { $gte: expense.amount }
        },
        // Category matches
        { 'conditions.categories': expense.category },
        // Department matches (would need employee department info)
        // Role matches
        { 'conditions.roles': 'employee' }
      ]
    };

    return await ApprovalRule.find(query)
      .populate('approvalFlow.steps.specificUser')
      .sort({ priority: -1 });
  }

  async applyRule(expense, rule) {
    const workflow = [];
    
    switch (rule.approvalFlow.type) {
      case 'sequential':
        await this.createSequentialWorkflow(expense, rule);
        break;
      case 'parallel':
        await this.createParallelWorkflow(expense, rule);
        break;
      case 'conditional':
        await this.createConditionalWorkflow(expense, rule);
        break;
      default:
        await this.createDefaultWorkflow(expense);
    }
  }

  async createSequentialWorkflow(expense, rule) {
    const workflow = [];
    
    for (let i = 0; i < rule.approvalFlow.steps.length; i++) {
      const step = rule.approvalFlow.steps[i];
      const approver = await this.getApprover(step, expense);
      
      if (approver) {
        workflow.push({
          approver: approver._id,
          status: 'pending',
          step: i,
          timeLimit: step.timeLimit || 72
        });
      }
    }

    expense.approvalWorkflow = workflow;
    expense.currentApprovalStep = 0;
  }

  async createParallelWorkflow(expense, rule) {
    const workflow = [];
    
    for (let i = 0; i < rule.approvalFlow.steps.length; i++) {
      const step = rule.approvalFlow.steps[i];
      const approver = await this.getApprover(step, expense);
      
      if (approver) {
        workflow.push({
          approver: approver._id,
          status: 'pending',
          step: 0, // All steps are parallel (step 0)
          timeLimit: step.timeLimit || 72
        });
      }
    }

    expense.approvalWorkflow = workflow;
    expense.currentApprovalStep = 0;
  }

  async createConditionalWorkflow(expense, rule) {
    const workflow = [];
    
    switch (rule.conditionalRules.type) {
      case 'percentage':
        await this.createPercentageWorkflow(expense, rule);
        break;
      case 'specific_approver':
        await this.createSpecificApproverWorkflow(expense, rule);
        break;
      case 'hybrid':
        await this.createHybridWorkflow(expense, rule);
        break;
      default:
        await this.createDefaultWorkflow(expense);
    }
  }

  async createPercentageWorkflow(expense, rule) {
    const { percentageRule } = rule.conditionalRules;
    const workflow = [];
    
    // Get all applicable approvers (e.g., all managers, all admins)
    const approvers = await this.getApproversForPercentageRule(rule, expense);
    
    approvers.forEach((approver, index) => {
      workflow.push({
        approver: approver._id,
        status: 'pending',
        step: index,
        timeLimit: 72
      });
    });

    expense.approvalWorkflow = workflow;
    expense.currentApprovalStep = 0;
    
    // Store percentage rule metadata
    expense.percentageRule = {
      requiredApprovals: Math.ceil((percentageRule.requiredApprovals / 100) * approvers.length),
      totalApprovers: approvers.length
    };
  }

  async createSpecificApproverWorkflow(expense, rule) {
    const { specificApproverRule } = rule.conditionalRules;
    
    expense.approvalWorkflow = [{
      approver: specificApproverRule.approverId,
      status: 'pending',
      step: 0,
      timeLimit: 72
    }];
    
    expense.currentApprovalStep = 0;
    expense.specificApproverRule = specificApproverRule;
  }

  async createHybridWorkflow(expense, rule) {
    const { hybridRule } = rule.conditionalRules;
    const workflow = [];
    
    // Add percentage-based approvers
    const percentageApprovers = await this.getApproversForPercentageRule(rule, expense);
    percentageApprovers.forEach((approver, index) => {
      workflow.push({
        approver: approver._id,
        status: 'pending',
        step: index,
        timeLimit: 72,
        approvalType: 'percentage'
      });
    });

    // Add specific approvers
    hybridRule.specificApprovers.forEach((specificApprover, index) => {
      workflow.push({
        approver: specificApprover.approverId,
        status: 'pending',
        step: percentageApprovers.length + index,
        timeLimit: 72,
        approvalType: 'specific',
        weight: specificApprover.weight
      });
    });

    expense.approvalWorkflow = workflow;
    expense.currentApprovalStep = 0;
    expense.hybridRule = hybridRule;
  }

  async createDefaultWorkflow(expense) {
    const workflow = [];
    
    // Get employee's manager
    const employee = await User.findById(expense.employee).populate('manager');
    
    if (employee.manager) {
      workflow.push({
        approver: employee.manager._id,
        status: 'pending',
        step: 0,
        timeLimit: 72
      });
    }

    // If no manager, escalate to admin
    if (workflow.length === 0) {
      const admin = await User.findOne({ 
        company: expense.company, 
        role: 'admin',
        isActive: true 
      });
      
      if (admin) {
        workflow.push({
          approver: admin._id,
          status: 'pending',
          step: 0,
          timeLimit: 72
        });
      }
    }

    expense.approvalWorkflow = workflow;
    expense.currentApprovalStep = 0;
  }

  async getApprover(step, expense) {
    switch (step.approverRole) {
      case 'manager':
        const employee = await User.findById(expense.employee).populate('manager');
        return employee.manager;
      
      case 'admin':
        return await User.findOne({ 
          company: expense.company, 
          role: 'admin',
          isActive: true 
        });
      
      case 'specific_user':
        return step.specificUser;
      
      default:
        return null;
    }
  }

  async getApproversForPercentageRule(rule, expense) {
    const approvers = [];
    
    // Get all managers in the company
    const managers = await User.find({
      company: expense.company,
      role: 'manager',
      isActive: true
    });
    
    // Get all admins in the company
    const admins = await User.find({
      company: expense.company,
      role: 'admin',
      isActive: true
    });
    
    approvers.push(...managers, ...admins);
    
    return approvers;
  }

  async checkConditionalApproval(expense) {
    if (expense.percentageRule) {
      return await this.checkPercentageApproval(expense);
    } else if (expense.specificApproverRule) {
      return await this.checkSpecificApproverApproval(expense);
    } else if (expense.hybridRule) {
      return await this.checkHybridApproval(expense);
    }
    
    return false;
  }

  async checkPercentageApproval(expense) {
    const { requiredApprovals, totalApprovers } = expense.percentageRule;
    
    const approvedCount = expense.approvalWorkflow.filter(
      step => step.status === 'approved'
    ).length;
    
    return approvedCount >= requiredApprovals;
  }

  async checkSpecificApproverApproval(expense) {
    const specificApproverStep = expense.approvalWorkflow.find(
      step => step.approver.toString() === expense.specificApproverRule.approverId.toString()
    );
    
    return specificApproverStep && specificApproverStep.status === 'approved';
  }

  async checkHybridApproval(expense) {
    const { hybridRule } = expense;
    let percentageMet = false;
    let specificApproverMet = false;
    
    // Check percentage requirement
    if (hybridRule.percentageRequired) {
      const percentageSteps = expense.approvalWorkflow.filter(
        step => step.approvalType === 'percentage'
      );
      const approvedPercentage = percentageSteps.filter(
        step => step.status === 'approved'
      ).length / percentageSteps.length * 100;
      
      percentageMet = approvedPercentage >= hybridRule.percentageRequired;
    }
    
    // Check specific approver requirement
    const specificSteps = expense.approvalWorkflow.filter(
      step => step.approvalType === 'specific'
    );
    specificApproverMet = specificSteps.some(
      step => step.status === 'approved'
    );
    
    // Apply operator
    if (hybridRule.operator === 'AND') {
      return percentageMet && specificApproverMet;
    } else {
      return percentageMet || specificApproverMet;
    }
  }

  async processEscalation(expense) {
    // Find escalation rules
    const rules = await ApprovalRule.find({
      company: expense.company,
      'escalationRules.enabled': true,
      isActive: true
    });

    for (const rule of rules) {
      const escalationRule = rule.escalationRules;
      
      // Check if any step has exceeded time limit
      const overdueSteps = expense.approvalWorkflow.filter(step => {
        const stepAge = (Date.now() - new Date(step.createdAt)) / (1000 * 60 * 60); // hours
        return step.status === 'pending' && stepAge > escalationRule.timeLimit;
      });

      if (overdueSteps.length > 0) {
        // Escalate to designated user
        const escalationStep = {
          approver: escalationRule.escalateTo,
          status: 'pending',
          step: expense.approvalWorkflow.length,
          timeLimit: escalationRule.timeLimit,
          isEscalation: true
        };

        expense.approvalWorkflow.push(escalationStep);
        expense.status = 'escalated';
        
        await expense.save();
        break;
      }
    }
  }
}

module.exports = new ApprovalService();
