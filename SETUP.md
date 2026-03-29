# ODDO Expense Reimbursement System - Setup Guide

## Overview

ODDO is a comprehensive expense reimbursement system with multi-level approval workflows, OCR receipt scanning, and flexible approval rules. This guide will help you set up the entire system from scratch.

## System Requirements

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn
- Git

## Quick Start

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd oddo-expense-system

# Install all dependencies (both server and client)
npm run install-deps
```

### 2. Environment Configuration

Copy the example environment file and configure your settings:

```bash
# Copy the environment file
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/oddo-expense-system
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development

# Email configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# OCR Configuration
TESSERACT_LANG=eng

# File upload configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=uploads/receipts
```

### 3. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# On macOS with Homebrew
brew services start mongodb-community

# On Windows
net start MongoDB

# On Linux
sudo systemctl start mongod
```

### 4. Run the Application

```bash
# Start both server and client in development mode
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Detailed Setup

### Backend Setup

1. **Install Server Dependencies**
   ```bash
   npm install
   ```

2. **Database Setup**
   - Ensure MongoDB is running
   - The application will automatically create the database and collections

3. **Environment Variables**
   - `PORT`: Server port (default: 5000)
   - `MONGODB_URI`: MongoDB connection string
   - `JWT_SECRET`: Secret key for JWT tokens
   - `NODE_ENV`: Environment (development/production)

4. **Start Server Only**
   ```bash
   npm run server
   ```

### Frontend Setup

1. **Install Client Dependencies**
   ```bash
   cd client
   npm install
   ```

2. **Environment Variables**
   Create `client/.env`:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

3. **Start Client Only**
   ```bash
   npm start
   ```

## Features

### Core Functionality

1. **Authentication & User Management**
   - Auto-create company and admin on signup
   - Role-based access control (Admin, Manager, Employee)
   - Manager relationships and team management

2. **Expense Management**
   - Submit expenses with receipts
   - OCR receipt scanning for automatic data extraction
   - Multi-currency support with automatic conversion
   - Categorization and tagging

3. **Approval Workflows**
   - Multi-level sequential approvals
   - Conditional approval rules (percentage, specific approver, hybrid)
   - Escalation rules for overdue approvals
   - Real-time approval tracking

4. **Dashboard & Analytics**
   - Role-specific dashboards
   - Expense statistics and trends
   - Pending approvals overview
   - Team expense tracking

### Advanced Features

1. **OCR Integration**
   - Automatic receipt scanning using Tesseract.js
   - Extract merchant, amount, date, and items
   - Confidence scoring and validation

2. **Currency Conversion**
   - Real-time exchange rates
   - Multi-currency expense submission
   - Company default currency conversion

3. **Approval Rules Engine**
   - Percentage-based approvals
   - Specific approver requirements
   - Hybrid rule combinations
   - Conditional workflows based on amount/category

## API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Register new user (auto-creates company)
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### User Management Endpoints

- `GET /api/users` - Get all users (Admin only)
- `POST /api/users` - Create new user (Admin only)
- `PUT /api/users/:id` - Update user (Admin only)
- `DELETE /api/users/:id` - Deactivate user (Admin only)

### Expense Endpoints

- `GET /api/expenses` - Get expenses (filtered by role)
- `POST /api/expenses` - Submit new expense
- `GET /api/expenses/:id` - Get expense details
- `PUT /api/expenses/:id/approve` - Approve expense
- `PUT /api/expenses/:id/reject` - Reject expense
- `GET /api/expenses/pending/approvals` - Get pending approvals

### OCR Endpoints

- `POST /api/ocr/scan-receipt` - Scan receipt with OCR

### Country/Currency Endpoints

- `GET /api/countries` - Get all countries
- `GET /api/countries/exchange-rates/:baseCurrency` - Get exchange rates
- `POST /api/countries/convert` - Convert currency

## Deployment

### Production Deployment

1. **Environment Setup**
   ```env
   NODE_ENV=production
   JWT_SECRET=your-secure-production-secret
   MONGODB_URI=mongodb://your-production-db
   ```

2. **Build Frontend**
   ```bash
   cd client
   npm run build
   ```

3. **Serve Static Files**
   - Configure your web server to serve the built frontend
   - API endpoints should be proxied to the Node.js server

### Docker Deployment

```dockerfile
# Dockerfile example
FROM node:16-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY client/package*.json ./client/

# Install dependencies
RUN npm ci --only=production
RUN cd client && npm ci --only=production

# Copy source code
COPY . .

# Build frontend
RUN cd client && npm run build

# Start application
CMD ["npm", "start"]
```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env`
   - Verify network connectivity

2. **JWT Token Issues**
   - Clear browser localStorage
   - Check JWT_SECRET in environment
   - Verify token expiration

3. **OCR Processing Errors**
   - Ensure sufficient memory for Tesseract.js
   - Check file size limits
   - Verify image format support

4. **Currency Conversion Failures**
   - Check API key configuration
   - Verify network connectivity
   - Check rate limits

### Logs and Debugging

- Server logs: Console output or configured logging service
- Client logs: Browser developer console
- Database logs: MongoDB logs

## Security Considerations

1. **JWT Security**
   - Use strong secret keys
   - Implement token expiration
   - Consider refresh tokens

2. **File Upload Security**
   - Validate file types and sizes
   - Scan for malware
   - Store uploads securely

3. **Data Validation**
   - Server-side validation for all inputs
   - Sanitize user inputs
   - Validate file uploads

4. **Rate Limiting**
   - Implement API rate limiting
   - Prevent brute force attacks
   - Monitor suspicious activity

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review the API documentation
3. Check the GitHub issues
4. Contact the development team

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
