# 🏢 ODDO Expense Management System

A **professional, modern, and user-friendly** expense management application built with React, TypeScript, and Node.js. Features real-time expense tracking, approval workflows, OCR receipt scanning, and comprehensive analytics.

## ✨ Key Features

### 🎯 Core Functionality
- **💰 Expense Management** - Create, submit, track, and manage expenses
- **👥 Approval Workflow** - Multi-level approval system for managers and admins
- **📊 Analytics Dashboard** - Real-time insights with beautiful charts and metrics
- **📱 OCR Receipt Scanning** - Upload and scan receipts automatically
- **👥 User Management** - Role-based access control (Admin, Manager, Employee)
- **💳 Multi-Currency Support** - Handle expenses in different currencies
- **🌍 Country Management** - Support for international teams

### 🎨 Professional UI/UX
- **🎨 Modern Design System** - Professional color palette and consistent styling
- **📱 Fully Responsive** - Works perfectly on desktop, tablet, and mobile
- **⚡ Smooth Animations** - Micro-interactions and transitions throughout
- **♿ Accessibility** - ARIA labels and keyboard navigation support
- **🌙 Dark Mode Ready** - CSS variables for easy theming

### 🛠️ Technical Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS, React Router
- **Backend**: Node.js, Express, JWT Authentication
- **Database**: In-memory storage with MongoDB-like API
- **UI Components**: Heroicons, Custom professional components
- **Development**: Hot reload, ESLint, Prettier configured

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn
- Modern web browser

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/krishkalantri24-code/oddo_hackathon-Chai-n-Codes.git
   cd oddo_hackathon-Chai-n-Codes
   ```

2. **Install dependencies**
   ```bash
   # Install server dependencies
   cd server
   npm install

   # Install client dependencies  
   cd ../client
   npm install
   ```

3. **Start the application**
   ```bash
   # Start backend server (port 5010)
   cd server
   npm start

   # Start frontend development server (port 3000)
   cd ../client  
   npm start
   ```

4. **Open your browser**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5010/api

## 📱 Demo Accounts

The application comes with pre-configured demo accounts:

### 🔑 Admin Account
- **Email**: `admin@demo.com`
- **Password**: `admin123`
- **Access**: Full system administration, user management, all expenses

### 👨‍💼 Manager Account  
- **Email**: `manager@demo.com`
- **Password**: `manager123`
- **Access**: Expense approval, team analytics, reporting

### 👤 Employee Account
- **Email**: `employee@demo.com`
- **Password**: `employee123`
- **Access**: Submit expenses, view own reports, basic analytics

## 🎯 Features Deep Dive

### Dashboard Overview
- **📊 Real-time Statistics** - Total expenses, pending approvals, approval rates
- **📈 Trend Analysis** - Monthly expense trends with interactive charts
- **💡 Quick Actions** - One-click expense submission and approval workflows
- **🎯 Category Breakdown** - Visual expense distribution by category
- **⏰ Recent Activity** - Latest expense submissions and approvals

### Expense Management
- **➕ Smart Expense Creation** - Intuitive form with auto-categorization
- **📸 Receipt Upload** - Drag-and-drop file upload with preview
- **🤖 OCR Integration** - Automatic receipt scanning and data extraction
- **📝 Rich Descriptions** - Support for detailed expense descriptions
- **🏷️ Category Management** - Pre-defined and custom expense categories
- **💱 Status Tracking** - Real-time status updates (Pending, Approved, Rejected)

### Approval Workflow
- **✅ One-Click Approvals** - Quick approval for standard expenses
- **❌ Rejection with Reasons** - Detailed rejection explanations
- **📝 Comment System** - Add notes to approvals/rejections
- **📧 Notifications** - Email-style notifications for status changes
- **📊 Approval Analytics** - Track approval times and rates

### User Experience
- **🎨 Professional Design** - Modern, clean, and intuitive interface
- **⚡ Performance** - Fast loading and smooth interactions
- **📱 Mobile-First** - Optimized for mobile devices
- **♿ Accessibility** - WCAG compliant with screen reader support
- **🌙 Consistent Theming** - Professional color scheme throughout

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the `server` directory:

```env
MONGODB_URI=mongodb://localhost:27017/oddo-expense-system
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=5010
```

### Client Configuration
The client will automatically connect to the backend at `http://localhost:5010/api`. To change this, create a `.env` file in the `client` directory:

```env
REACT_APP_API_URL=http://localhost:5010/api
```

## 📁 Project Structure

```
oddo-hackathon-Chai-n-Codes/
├── client/                 # React frontend application
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── contexts/     # React contexts (Auth, etc.)
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   ├── styles.css    # Professional design system
│   │   └── App.tsx       # Main App component
│   └── package.json
├── server/                # Node.js backend API
│   ├── routes/           # API route handlers
│   ├── db.js            # In-memory database
│   ├── index.js          # Server entry point
│   └── package.json
├── README.md              # This file
└── .gitignore           # Git ignore patterns
```

## 🛠️ Development

### Available Scripts

#### Client Scripts
```bash
npm start          # Start development server
npm run build       # Build for production
npm test            # Run tests
npm run lint        # Run ESLint
```

#### Server Scripts  
```bash
npm start          # Start development server
npm test            # Run tests
npm run lint        # Run ESLint
```

### Development Workflow
1. **Feature Branches** - Create branches for new features
2. **Code Reviews** - All changes require review
3. **Testing** - Comprehensive testing before deployment
4. **Documentation** - Update docs for new features

## 🔒 Security Features

- **🔐 JWT Authentication** - Secure token-based authentication
- **🛡️ Role-Based Access** - Granular permissions by user role
- **🔒 Input Validation** - Server-side validation for all inputs
- **🚫 XSS Protection** - Input sanitization and output encoding
- **🔑 Secure Headers** - Proper security headers configuration

## 📊 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Expense Endpoints
- `GET /api/expenses` - List all expenses
- `POST /api/expenses` - Create new expense
- `GET /api/expenses/:id` - Get expense details
- `PUT /api/expenses/:id` - Update expense
- `PUT /api/expenses/:id/approve` - Approve expense
- `PUT /api/expenses/:id/reject` - Reject expense

### User Endpoints
- `GET /api/users` - List all users
- `POST /api/users` - Create new user
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## 🎨 Design System

### Color Palette
- **Primary**: Blue gradient (#0ea5e9 → #0284c7)
- **Success**: Green (#10b981 → #059669)
- **Warning**: Orange (#f59e0b → #d97706)
- **Error**: Red (#ef4444 → #dc2626)
- **Neutral**: Gray scale (#fafafa → #171717)

### Typography
- **Font Family**: Inter, system fonts
- **Font Sizes**: Responsive scaling (0.875rem - 2.25rem)
- **Font Weights**: 400 (regular), 500 (medium), 600 (semibold), 700 (bold)

### Spacing System
- **Base Unit**: 0.25rem (4px)
- **Scale**: 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20
- **Usage**: Consistent margins, padding, gaps

## 📱 Mobile Optimization

- **📱 Responsive Design** - Mobile-first approach
- **👆 Touch-Friendly** - Large tap targets and gestures
- **⚡ Performance** - Optimized for mobile networks
- **🎯 Progressive Enhancement** - Core features work on all devices

## 🚀 Deployment

### Production Build
```bash
# Build client for production
cd client
npm run build

# The build will be in client/build/
```

### Environment Setup
- **Development**: Local development with hot reload
- **Staging**: Pre-production testing environment
- **Production**: Optimized build with minification

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Style
- **TypeScript** for type safety
- **ESLint** for code quality
- **Prettier** for consistent formatting
- **Conventional Commits** for clear history

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **React Team** - For the amazing React framework
- **Heroicons** - For beautiful icon components
- **Tailwind CSS** - For utility-first CSS framework
- **Express.js** - For the robust Node.js framework

## 📞 Support

For support, questions, or contributions:

- **📧 Issues**: [GitHub Issues](https://github.com/krishkalantri24-code/oddo_hackathon-Chai-n-Codes/issues)
- **📧 Discussions**: [GitHub Discussions](https://github.com/krishkalantri24-code/oddo_hackathon-Chai-n-Codes/discussions)
- **📧 Email**: krishkalantri24@example.com

---

<div align="center">

### 🏢 **Built with ❤️ for the ODDO Hackathon**

**A professional expense management system that makes expense tracking effortless and approval workflows seamless.**

[![GitHub stars](https://img.shields.io/github/stars/krishkalantri24-code/oddo_hackathon-Chai-n-Codes?style=social)]
[![GitHub forks](https://img.shields.io/github/forks/krishkalantri24-code/oddo_hackathon-Chai-n-Codes?style=social)]
[![GitHub issues](https://img.shields.io/github/issues/krishkalantri24-code/oddo_hackathon-Chai-n-Codes)]
[![GitHub license](https://img.shields.io/github/license/krishkalantri24-code/oddo_hackathon-Chai-n-Codes?style=flat)]

</div>
