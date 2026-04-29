# User Management CRUD API

A full-stack Node.js application with Express backend, MongoDB database, and responsive HTML/CSS/JavaScript frontend. Includes user management with file upload functionality.

## Features

✅ **Create Users** - Add new users with name, email, phone, and age  
✅ **Read Users** - View all users or get a specific user by ID  
✅ **Update Users** - Edit user information and replace files  
✅ **Delete Users** - Remove users from the database  
✅ **File Upload** - Upload and download documents (PDF, DOC, DOCX, TXT, JPG, PNG)  
✅ **Responsive UI** - Beautiful frontend with modern design  
✅ **REST API** - Complete REST API for integration  

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB (with Mongoose ODM)
- **File Upload**: Multer
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Server**: Running on port 3000 (configurable)

## Project Structure

```
backend/
├── index.js                 # Main server file
├── package.json             # Project dependencies
├── .env                     # Environment variables (PORT, MONGODB_URI)
├── index.html              # Frontend HTML
├── styles.css              # Frontend CSS
├── script.js               # Frontend JavaScript
├── config/
│   └── db.js              # MongoDB connection
├── models/
│   └── User.js            # User schema and model
├── routes/
│   └── users.js           # API routes
└── uploads/               # Directory for uploaded files
```

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)
- MongoDB Account (MongoDB Atlas recommended)

### Steps

1. **Clone or navigate to the project directory**
   ```bash
   cd /Users/laptopbazaar/Desktop/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file** (if not already created)
   ```bash
   cat > .env << EOF
   MONGODB_URI=mongodb+srv://username:password@cluster0.dpxw4s7.mongodb.net/crud_app
   PORT=3000
   NODE_ENV=development
   EOF
   ```

4. **Update MongoDB credentials**
   - Replace `username`, `password`, and `cluster_name` with your MongoDB Atlas credentials
   - Ensure your IP is whitelisted in MongoDB Atlas Network Access

## Running the Server

### Development Mode
```bash
npm start
```

### With Nodemon (auto-reload on file changes)
```bash
npm run dev
```

The server will start on `http://localhost:3000`

## Usage

### Access the Frontend

Open your browser and go to:
```
http://localhost:3000
```

### API Endpoints

#### **Create User**
```bash
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "age": 30
}
```

#### **Create User with File**
```bash
POST /api/users
Content-Type: multipart/form-data

Form Data:
- name: John Doe
- email: john@example.com
- phone: 1234567890
- age: 30
- file: (binary file)
```

#### **Get All Users**
```bash
GET /api/users
```

#### **Get User by ID**
```bash
GET /api/users/{USER_ID}
```

#### **Update User**
```bash
PUT /api/users/{USER_ID}
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "newemail@example.com",
  "phone": "9876543210",
  "age": 25
}
```

#### **Update User with File**
```bash
PUT /api/users/{USER_ID}
Content-Type: multipart/form-data

Form Data:
- name: Updated Name
- email: newemail@example.com
- file: (binary file)
```

#### **Delete User**
```bash
DELETE /api/users/{USER_ID}
```

## Frontend Features

### Create User Section
- Fill in user details (name, email, phone, age)
- Optional file upload
- Click "Create User" button

### Users List
- Displays all users in a responsive grid
- Shows user details and uploaded file
- Download files directly
- Edit and Delete buttons

### Update User Section
- Enter the User ID
- Update only the fields you need
- Optional file upload to replace existing file
- Click "Update User" button

## File Upload

### Supported File Types
- Documents: PDF, DOC, DOCX, TXT
- Images: JPG, PNG

### Constraints
- Maximum file size: 10MB
- Files are stored in `/uploads` directory
- Files can be downloaded from user cards

## cURL Examples

### Create a User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Smith",
    "email": "jane@example.com",
    "phone": "9876543210",
    "age": 28
  }'
```

### Get All Users
```bash
curl http://localhost:3000/api/users
```

### Get Single User
```bash
curl http://localhost:3000/api/users/507f1f77bcf86cd799439011
```

### Update User
```bash
curl -X PUT http://localhost:3000/api/users/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Name",
    "age": 35
  }'
```

### Delete User
```bash
curl -X DELETE http://localhost:3000/api/users/507f1f77bcf86cd799439011
```

## Environment Variables

Create a `.env` file in the root directory:

```env
# MongoDB Connection String
MONGODB_URI=mongodb+srv://username:password@cluster0.dpxw4s7.mongodb.net/database_name

# Server Port
PORT=3000

# Node Environment
NODE_ENV=development
```

### Getting MongoDB Connection String

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Create a cluster if you don't have one
3. Click "Connect"
4. Choose "Connect your application"
5. Copy the connection string
6. Replace `<password>` and `<database>` with your values

## Dependencies

```json
{
  "dependencies": {
    "express": "^5.2.1",
    "mongoose": "^9.6.0",
    "dotenv": "^17.4.2",
    "multer": "^2.1.1",
    "nodemon": "^3.1.14"
  }
}
```

## Error Handling

### Common Issues

**1. Cannot destructure property 'name' of 'req.body' as it is undefined**
- Ensure Express middleware is properly configured
- Check that form data is being sent correctly

**2. MongoDB Connection Timeout**
- Verify MongoDB URI in `.env`
- Check if your IP is whitelisted in MongoDB Atlas
- Ensure MongoDB credentials are correct

**3. 403 Forbidden Error**
- Check if port 5000 is in use (common on macOS)
- Change PORT in `.env` to an available port (e.g., 3000)

**4. File Upload Error**
- Check file size (max 10MB)
- Verify file type is supported
- Ensure `/uploads` directory exists

## Troubleshooting

### Server won't start
```bash
# Check if port is already in use
lsof -i :3000

# If used, change PORT in .env or kill the process
kill -9 <PID>
```

### MongoDB connection fails
- Check `.env` file for correct MONGODB_URI
- Verify credentials are URL-encoded
- Add your IP to MongoDB Atlas Network Access

### Frontend not loading
- Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
- Check browser console for errors (F12)
- Ensure server is running

## License

ISC

## Author

Created for User Management CRUD System

---

**Need Help?**
- Check the console output for error messages
- Verify all environment variables are set
- Ensure MongoDB is connected and accessible
- Check file sizes and types for uploads
