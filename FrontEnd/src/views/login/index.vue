<template>
  <div class="auth-container">
    <div class="auth-card">
      <h2 v-if="mode === 'login'">Sign In</h2>
      <h2 v-else-if="mode === 'signup'">Create your account</h2>
      <h2 v-else>Reset your password</h2>

      <p class="subtitle">
        <span v-if="mode === 'login'">Please enter your details</span>
        <span v-else-if="mode === 'signup'">Let's get started</span>
        <span v-else>Enter your email to reset your password</span>
      </p>

      <el-form
        :model="currentForm"
        :rules="currentRules"
        ref="formRef"
        label-position="top"
        validate-on-rule-change="false"
        :validate-on-rule-change="false"
        @keyup.enter.native.prevent="onSubmit"
      >
        <template v-if="mode === 'login'">
          <el-form-item label="Email" prop="email" >
            <el-input v-model="loginForm.email" placeholder="Email address" />
          </el-form-item>
          <el-form-item label="Password" prop="password">
            <el-input v-model="loginForm.password" placeholder="Password" show-password />
          </el-form-item>
        </template>

        <template v-if="mode === 'signup'">
          <el-form-item label="Email" prop="email">
            <el-input v-model="registerForm.email" placeholder="Email address" />
          </el-form-item>
          <el-form-item label="Password" prop="password">
            <el-input v-model="registerForm.password" placeholder="Password" show-password />
          </el-form-item>
          <el-form-item label="First Name" prop="firstName">
            <el-input v-model="registerForm.firstName" placeholder="First Name" />
          </el-form-item>
          <el-form-item label="Last Name" prop="lastName">
            <el-input v-model="registerForm.lastName" placeholder="Last Name" />
          </el-form-item>
        </template>

        <template v-if="mode === 'reset'">
          <el-form-item label="Email" prop="email">
            <el-input v-model="resetForm.email" placeholder="Email address" />
          </el-form-item>
        </template>

        <div class="actions">
          <!-- <el-checkbox v-if="mode === 'login'" v-model="form.rememberMe">Remember for 30 days</el-checkbox> -->
          <span class="forgot" v-if="mode === 'login'" @click="mode = 'reset'">Forgot password</span>
        </div>

        <el-button type="primary" class="main-button" @click="onSubmit">
          {{ mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Sign up' : 'Send reset link' }}
        </el-button>

        <div class="footer-switch">
          <span v-if="mode === 'login'">
            Don't have an account?
            <a @click="mode = 'signup'">Sign up</a>
          </span>
          <span v-else-if="mode === 'signup'">
            Already have an account?
            <a @click="mode = 'login'">Sign in</a>
          </span>
          <span v-else>
            Back to <a @click="mode = 'login'">Sign in</a>
          </span>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { setToken } from '@/utils/auth'

export default {
  name: 'AuthPage',
  data() {
    return {
      mode: 'login',
      loginForm: {
        email: '',
        password: '',
        rememberMe: false
      },
      registerForm: {
        email: '',
        password: '',
        firstName: '',
        lastName: ''
      },
      resetForm:{
        email: ''
      },
      loginRules: {
        email: [
          { required: true, message: 'Please input email'},
          { type: 'email', message: 'Invalid email format', trigger: 'blur' }
        ],
        password: [
          { required: true, message: 'Please input password'},
          { min: 3, message: 'Password must be at least 6 characters', trigger: 'blur' }
        ]
      },
      registerRules: {
        email: [
          { required: true, message: 'Please input email'},
          { type: 'email', message: 'Invalid email format', trigger: 'blur' }
        ],
        password: [
          { required: true, message: 'Please input password' },
          {
            pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/,
            message: 'Password must be at least 8 characters and include uppercase, lowercase, number, and symbol',
            trigger: 'blur'
          }
        ],
        firstName: [
          { required: true, message: 'Please input first name'},
        ],
        lastName: [{ required: true, message: 'Please input last name' }]
      },
      resetRules: {
        email: [
          { required: true, message: 'Please input email'},
          { type: 'email', message: 'Invalid email format', trigger: 'blur' }
        ]
      }
    }
  },
  watch: {
    mode(){
      this.$refs.formRef.resetFields();
    }
  },
  computed: {
    currentForm() {
      if(this.mode === 'login'){
        return this.loginForm
      }else if(this.mode === 'signup'){
        return this.registerForm
      }else{
        return this.resetForm
      }
    },
    currentRules() {
      if(this.mode === 'login'){
        return this.loginRules
      }else if(this.mode === 'signup'){
        return this.registerRules
      }else{
        return this.resetRules
      }
    }
  },
  created:{
    
  },
  methods: {
    onSubmit() {
      this.$refs.formRef.validate(async valid => {
        if (!valid) return

        try {
          if (this.mode === 'login') {
            const response = await axios.post('/users/login', {
              email: this.currentForm.email,
              password: this.currentForm.password
            })

            setToken(response.token)
            localStorage.setItem('userId', response.data.user.id)
            localStorage.setItem('token',response.data.token)
            localStorage.setItem('userFirstName', response.data.user.firstName)
            localStorage.setItem('userLastName', response.data.user.lastName)
            localStorage.setItem('userEmail', response.data.user.email)
            localStorage.setItem('isAdmin', response.data.user.isAdmin)

            const userId = response.data.user.id;
if (userId) {
  const sse = new EventSource(`http://127.0.0.1:3000/events?userId=${userId}&isAdmin=false`);
  sse.onmessage = (e) => {
    console.log(`http://127.0.0.1:3000/events?userId=${userId}&isAdmin=false`)
    const { msg, order } = JSON.parse(e.data);
    if (Notification.permission === 'granted') {
      new Notification('Old Phone Deal Order Notification', { body: msg });
    }
  };
  sse.onerror = (err) => {
    console.error('SSE error:', err);
  };
}

            this.$message.success('Login successful!')
            await this.$store.dispatch('user/login', this.currentForm)
            this.$router.push(this.redirect || '/')

          } else if (this.mode === 'signup') {
            const response = await axios.post('/users/register', {
              email: this.currentForm.email,
              password: this.currentForm.password,
              firstName: this.currentForm.firstName,
              lastName: this.currentForm.lastName
            })

            this.$message.success(response.data.message || 'Registration successful! Please check your email to verify your account.')
            this.mode = 'login'

          } else if (this.mode === 'reset') {
            const response = await axios.post('/users/reset-password/request', {
              email: this.currentForm.email
            })

            this.$message.success(response.data.message || 'Reset link sent to your email!')
            this.mode = 'login'
          }
        } catch (err) {
          this.$message.error(err.response?.data?.message || 'Operation failed')
        }
      })
    }
  }
}
</script>

<style scoped>
.el-form-item {
  margin-bottom: 12px !important; 
}
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: #f5f5f5;
}
.auth-card {
  background: white;
  border-radius: 8px;
  padding: 40px;
  width: 400px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}
.subtitle {
  color: #999;
  margin-bottom: 20px;
}
.actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  margin-top: 20px;
  font-size: 14px;
}
.forgot {
  color: #409EFF;
  cursor: pointer;
}
.main-button {
  width: 100%;
  margin-bottom: 20px;
}
.footer-switch {
  text-align: center;
  font-size: 14px;
}
.footer-switch a {
  color: #409EFF;
  cursor: pointer;
}
</style>
