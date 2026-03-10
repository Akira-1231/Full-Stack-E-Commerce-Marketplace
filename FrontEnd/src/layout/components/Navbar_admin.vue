<template>
  <div class="adminnavbar">
    <!-- Logo -->
    <router-link to="/admin/users" class="logo">
      <img src="/logo.jpg" alt="Admin Logo" />
    </router-link>

    <!-- Admin Sections -->
    <div class="nav-links">
      <router-link to="/admin/users" class="nav-item">User Management</router-link>
      <router-link to="/admin/listings" class="nav-item">Listing Management</router-link>
      <router-link to="/admin/reviews" class="nav-item">Review Moderation</router-link>
      <router-link to="/admin/sales" class="nav-item">Sales Log</router-link>
      <!-- <router-link to="/admin/security" class="nav-item">Security</router-link> -->
    </div>

    <!-- Right-side controls -->
    <div class="right-menu">
      <el-dropdown class="avatar-container" trigger="click">
        <div class="avatar-wrapper">
          <img :src="avatar ? avatar + '?imageView2/1/w/80/h/80' : '/avo.jpeg'" class="user-avatar" />
          <i class="el-icon-caret-bottom" />
        </div>
        <el-dropdown-menu slot="dropdown" class="user-dropdown">
          <router-link to="/admin/profile"><el-dropdown-item>Profile</el-dropdown-item></router-link>
          <el-dropdown-item divided @click.native="logout">
            <span style="display: block;">Log Out</span>
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'AdminNavbar',
  computed: {
    ...mapGetters(['avatar'])
  },
  methods: {
    async logout() {
      localStorage.setItem('token','undefined')
      localStorage.setItem('isAdmin',false)
      await this.$store.dispatch('user/logout')
      this.token = localStorage.getItem('token');
      this.$router.push(`/admin/login`);
      this.$message.success('You have been log out')
      
    }
  }
}
</script>

<style lang="scss" scoped>
.adminnavbar {
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  padding: 0 30px;

  .logo img {
    height: 60px;
  }

  .nav-links {
    display: flex;
    gap: 30px;
    flex: 1;
    margin-left: 40px;

    .nav-item {
      font-size: 16px;
      font-weight: 500;
      color: #333;
      text-decoration: none;

      &:hover {
        color: #409EFF;
      }
    }
  }

  .right-menu {
    display: flex;
    align-items: center;

    .avatar-container {
      margin-right: 30px;
      align-items: center;

      .avatar-wrapper {
        margin-top: 5px;
        position: relative;
        align-items: center;

        .user-avatar {
          cursor: pointer;
          width: 40px;
          height: 40px;
          border-radius: 10px;
          align-items: center;
        }

        .el-icon-caret-bottom {
          cursor: pointer;
          position: absolute;
          right: -20px;
          top: 25px;
          font-size: 12px;
        }
      }
    }
  }
}
</style>
