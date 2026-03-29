import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../contexts/AuthContext';

interface ProfileFormData {
  firstName: string;
  lastName: string;
  email: string;
  department?: string;
  position?: string;
  defaultCurrency?: string;
}

const Profile: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<ProfileFormData>();

  useEffect(() => {
    if (user) {
      setValue('firstName', user.firstName);
      setValue('lastName', user.lastName);
      setValue('email', user.email);
      setValue('department', user.department || '');
      setValue('position', user.position || '');
      setValue('defaultCurrency', user.company?.defaultCurrency || 'USD');
    }
  }, [user, setValue]);

  const onSubmit = async (data: ProfileFormData) => {
    try {
      setIsLoading(true);
      setError('');
      setSuccess('');

      // Note: In a real app, you'd have an update profile endpoint
      // For now, we'll just show a success message
      setSuccess('Profile updated successfully!');
      
      // Update local user context
      updateUser(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Profile</h1>
        <p className="mt-1 text-sm text-gray-600">
          Manage your personal information and account settings
        </p>
      </div>

      {error && (
        <div className="bg-error-50 border border-error-200 text-error-600 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-success-50 border border-success-200 text-success-600 px-4 py-3 rounded-md">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Form */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">Personal Information</h3>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="card-body space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                    First Name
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
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-error-600">{errors.firstName.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                    Last Name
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
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-error-600">{errors.lastName.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address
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
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-error-600">{errors.email.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="department" className="block text-sm font-medium text-gray-700">
                    Department
                  </label>
                  <input
                    {...register('department')}
                    type="text"
                    className="mt-1 input-field"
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
                  />
                </div>
              </div>

              <div>
                <label htmlFor="defaultCurrency" className="block text-sm font-medium text-gray-700">
                  Default Currency
                </label>
                <select
                  {...register('defaultCurrency')}
                  className="mt-1 input-field"
                >
                  <option value="USD">USD - US Dollar</option>
                  <option value="EUR">EUR - Euro</option>
                  <option value="GBP">GBP - British Pound</option>
                  <option value="JPY">JPY - Japanese Yen</option>
                  <option value="CAD">CAD - Canadian Dollar</option>
                  <option value="AUD">AUD - Australian Dollar</option>
                  <option value="CHF">CHF - Swiss Franc</option>
                  <option value="CNY">CNY - Chinese Yuan</option>
                  <option value="INR">INR - Indian Rupee</option>
                  <option value="BRL">BRL - Brazilian Real</option>
                </select>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn btn-primary disabled:opacity-50"
                >
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar Information */}
        <div className="space-y-6">
          {/* Account Overview */}
          <div className="card">
            <div className="card-header">
              <h3 className="text-lg font-medium text-gray-900">Account Overview</h3>
            </div>
            <div className="card-body">
              <div className="text-center mb-6">
                <div className="h-20 w-20 rounded-full bg-primary-500 flex items-center justify-center mx-auto">
                  <span className="text-white text-2xl font-medium">
                    {user.firstName[0]}{user.lastName[0]}
                  </span>
                </div>
                <h4 className="mt-4 text-lg font-medium text-gray-900">
                  {user.firstName} {user.lastName}
                </h4>
                <p className="text-sm text-gray-500 capitalize">{user.role}</p>
              </div>

              <dl className="space-y-3">
                <div className="flex items-center">
                  <div className="w-3 h-3 mr-3"></div>
                  <div>
                    <dt className="text-sm text-gray-500">Email</dt>
                    <dd className="text-sm text-gray-900">{user.email}</dd>
                  </div>
                </div>

                {user.employeeId && (
                  <div className="flex items-center">
                    <div className="w-3 h-3 mr-3"></div>
                    <div>
                      <dt className="text-sm text-gray-500">Employee ID</dt>
                      <dd className="text-sm text-gray-900">{user.employeeId}</dd>
                    </div>
                  </div>
                )}

                {user.department && (
                  <div className="flex items-center">
                    <div className="w-3 h-3 mr-3"></div>
                    <div>
                      <dt className="text-sm text-gray-500">Department</dt>
                      <dd className="text-sm text-gray-900">{user.department}</dd>
                    </div>
                  </div>
                )}

                {user.position && (
                  <div className="flex items-center">
                    <div className="w-3 h-3 mr-3"></div>
                    <div>
                      <dt className="text-sm text-gray-500">Position</dt>
                      <dd className="text-sm text-gray-900">{user.position}</dd>
                    </div>
                  </div>
                )}
              </dl>
            </div>
          </div>

          {/* Company Information */}
          {user.company && (
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-medium text-gray-900">Company Information</h3>
              </div>
              <div className="card-body">
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm text-gray-500">Company Name</dt>
                    <dd className="text-sm text-gray-900">{user.company.name}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500">Country</dt>
                    <dd className="text-sm text-gray-900">{user.company.country}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-gray-500">Default Currency</dt>
                    <dd className="text-sm text-gray-900">{user.company.defaultCurrency}</dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {/* Manager Information */}
          {user.manager && (
            <div className="card">
              <div className="card-header">
                <h3 className="text-lg font-medium text-gray-900">Manager</h3>
              </div>
              <div className="card-body">
                <div className="flex items-center">
                  <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                    <span className="text-white text-sm font-medium">
                      {user.manager.firstName[0]}{user.manager.lastName[0]}
                    </span>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">
                      {user.manager.firstName} {user.manager.lastName}
                    </p>
                    <p className="text-sm text-gray-500">{user.manager.email}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
