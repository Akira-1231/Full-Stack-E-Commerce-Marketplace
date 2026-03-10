# Full-Stack E-Commerce Marketplace

This is an online marketplace where users can buy pre-owned phones.

## **Getting Started**

To get start project, meet the following requirements.

```markdown
**Node.js and npm**
   - Node.js version >= 8.9
   - npm version >= 3.0.0

**MongoDB**
   - MongoDB Community Edition
   - MongoDB should be running on the default port (27017)

**Development Tools**
   - Git
   - A code editor (VS Code recommended)
```

### **Installing**

A step by step series of examples that tell you how to get a development env running

Say what the step will be

```markdown
# Install root dependencies
   npm install

# Install backend dependencies
   cd BackEnd
   npm install

# Install frontend dependencies
   cd ../FrontEnd
   npm install
```

And repeat

```
until finished
```

End with an example of getting some data out of the system or using it for a little demo

## **Deployment**

Modify the data structure using the following command

```jsx
cd data
chmod +X run.sh
sudo bash run.sh
```

To use the email verification function and reset password function, do following operations:

Step1: Go to the [https://resend.com/](https://resend.com/) to get your own API and token.

Step2: Copy the token and paste it into the /Backend/.env file, replace the `RESEND_API_KEY`.

Step3: Now you can use the above functions.

Add additional notes about how to deploy this on a live system

```bash
cd backend
sudo npm start
```

```bash
# Open another terminal
cd frontend
sudo npm run dev
```

## **Built With**

- [Vue.js](https://vuejs.org/) - Frontend framework
- Element UI - Component library
- [Express.js](https://expressjs.com/) - Backend framework
- [MongoDB](https://www.mongodb.com/) - NoSQL database
- [Mongoose](https://mongoosejs.com/) - MongoDB ODM
- [GridFS](https://docs.mongodb.com/manual/core/gridfs/) - For image storage
- [Resend](https://resend.com/) - Email service (for password reset)
- [JWT](https://jwt.io/) - Authentication
- [Bcrypt](https://github.com/kelektiv/node.bcrypt.js/) - Password hashing
