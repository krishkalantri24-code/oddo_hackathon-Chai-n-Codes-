import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { usersAPI } from '../services/api';
import {
  UserIcon,
  ArrowLeftIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';

interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  role: 'employee' | 'manager' | 'admin';
  department?: string;
  position?: string;
  managerId?: string;
}

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'employee' | 'manager' | 'admin';
  department?: string;
  position?: string;
  manager?: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  employeeId?: string;
}

const UserForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [managers, setManagers] = useState<User[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<UserFormData>();

  const selectedRole = watch('role');

  const fetchUser = useCallback(async (userId: string) => {
    try {
      const response = await usersAPI.getById(userId);
      const userData = response.data.user;
      
      setValue('firstName', userData.firstName);
      setValue('lastName', userData.lastName);
      setValue('email', userData.email);
      setValue('role', userData.role);
      setValue('department', userData.department || '');
      setValue('position', userData.position || '');
      if (userData.manager) {
        setValue('managerId', userData.manager._id);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch user');
    }
  }, [setValue]);

  const fetchManagers = useCallback(async () => {
    try {
      const response = await usersAPI.getByRole('manager');
      setManagers(response.data.users);
    } catch (err) {
      console.error('Error fetching managers:', err);
    }
  }, []);

  useEffect(() => {
    if (id) {
      setIsEditing(true);
      fetchUser(id);
    }
    fetchManagers();
  }, [id, fetchUser, fetchManagers]);

  const onSubmit = async (data: UserFormData) => {
    try {
      setIsLoading(true);
      setError('');

      if (isEditing) {
        // Don't send password if it's empty during edit
        if (!data.password) {
          delete data.password;
        }
        await usersAPI.update(id!, data);
      } else {
        // Password is required for new users
        if (!data.password) {
          setError('Password is required for new users');
          return;
        }
        await usersAPI.create(data);
      }

      navigate('/users');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save user');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center">
        <button
          onClick={() => navigate('/users')}
          className="mr-4 p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            {isEditing ? 'Edit User' : 'Add New User'}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {isEditing ? 'Update user information and permissions' : 'Create a new user account'}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-error-50 border border-error-200 text-error-600 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Personal Information */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <UserIcon className="h-5 w-5 mr-2" />
                Personal Information
              </h3>
            </div>
            <div className="card-body space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                    First Name *
                  </label>
                  <input
                    {...register('firstName', {
                      required: 'First name is required',
                      minLength: {
                        value: 2,
                        message: 'First name must be at least 2 characters',
                      },
                    })}
                    type="text"
                    className="mt-1 input-field"
                    placeholder="John"
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-error-600">{errors.firstName.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                    Last Name *
                  </label>
                  <input
                    {...register('lastName', {
                      required: 'Last name is required',
                      minLength: {
                        value: 2,
                        message: 'Last name must be at least 2 characters',
                      },
                    })}
                    type="text"
                    className="mt-1 input-field"
                    placeholder="Doe"
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-error-600">{errors.lastName.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address *
                </label>
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address',
                    },
                  })}
                  type="email"
                  className="mt-1 input-field"
                  placeholder="john.doe@company.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-error-600">{errors.email.message}</p>
                )}
              </div>

              {!isEditing && (
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password *
                  </label>
                  <input
                    {...register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters',
                      },
                    })}
                    type="password"
                    className="mt-1 input-field"
                    placeholder="••••••••"
                  />
                  {errors.password && (
                    <p className="mt-1 text-sm text-error-600">{errors.password.message}</p>
                  )}
                </div>
              )}

              {isEditing && (
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    New Password (leave blank to keep current)
                  </label>
                  <input
                    {...register('password', {
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters',
                      },
                    })}
                    type="password"
                    className="mt-1 input-field"
                    placeholder="••••••••"
                  />
                  {errors.password && (
                    <p className="mt-1 text-sm text-error-600">{errors.password.message}</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Role and Organization */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900 flex items-center">
                <UserGroupIcon className="h-5 w-5 mr-2" />
                Role & Organization
              </h3>
            </div>
            <div className="card-body space-y-4">
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                  Role *
                </label>
                <select
                  {...register('role', {
                    required: 'Role is required',
                  })}
                  className="mt-1 input-field"
                >
                  <option value="">Select a role</option>
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
                {errors.role && (
                  <p className="mt-1 text-sm text-error-600">{errors.role.message}</p>
                )}
              </div>

              {selectedRole === 'employee' && managers.length > 0 && (
                <div>
                  <label htmlFor="managerId" className="block text-sm font-medium text-gray-700">
                    Manager
                  </label>
                  <select
                    {...register('managerId')}
                    className="mt-1 input-field"
                  >
                    <option value="">No manager</option>
                    {managers.map((manager) => (
                      <option key={manager._id} value={manager._id}>
                        {manager.firstName} {manager.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="department" className="block text-sm font-medium text-gray-700">
                  Department
                </label>
                <input
                  {...register('department')}
                  type="text"
                  className="mt-1 input-field"
                  placeholder="Engineering"
                />
              </div>

              <div>
                <label htmlFor="position" className="block text-sm font-medium text-gray-700">
                  Position
                </label>
                <input
                  {...register('position')}
                  type="text"
                  className="mt-1 input-field"
                  placeholder="Software Engineer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Role Information */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">Role Permissions</h3>
          </div>
          <div className="card-body">
            <div className="text-sm text-gray-600">
              {selectedRole === 'admin' && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Admin Permissions:</h4>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Create and manage users</li>
                    <li>Set roles and manager relationships</li>
                    <li>Configure approval rules</li>
                    <li>View all company expenses</li>
                    <li>Override approvals</li>
                  </ul>
                </div>
              )}
              {selectedRole === 'manager' && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Manager Permissions:</h4>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Approve/reject team expenses</li>
                    <li>View team expense history</li>
                    <li>Escalate expenses per rules</li>
                    <li>Submit own expenses</li>
                  </ul>
                </div>
              )}
              {selectedRole === 'employee' && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Employee Permissions:</h4>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Submit expenses</li>
                    <li>View own expense history</li>
                    <li>Check approval status</li>
                    <li>Upload receipts with OCR</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/users')}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary disabled:opacity-50"
          >
            {isLoading ? 'Saving...' : (isEditing ? 'Update User' : 'Create User')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserForm;
