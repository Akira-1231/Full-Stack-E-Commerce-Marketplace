<template>
  <div class="navbar">
    <router-link to="/" style="height: 100%; float: left;margin-left: 30px;">
      <img src="/logo.jpg" alt="OldPhone Deals Logo" style="align-items: center; height: 100%;" />
    </router-link>

    <div class="search-container" style=" float: left;margin-left: 50px;">
      <el-input
        v-model="input"
        placeholder="Search products"
        clearable
        @keydown.enter.native="onSearch"
        style="width: 240px;"
      />
      <el-button  icon="el-icon-search" @click="onSearch" circle></el-button>
    </div>

    <div class="right-menu" style="align-items: center;vertical-align: middle;display: flex;">
       <el-button type="primary" plain round @click="goToCart" style="margin-right: 20px;align-items: center;vertical-align: middle;"> <svg-icon icon-class="cart" style="margin-right: 7px;"/>
    <span>Cart</span>
  </el-button>

      <template v-if="isLoggedIn">
        <el-dropdown class="avatar-container" trigger="click">
          <div class="avatar-wrapper" style="align-items: center;vertical-align: middle;">
            <img :src="avatar ? avatar + '?imageView2/1/w/80/h/80' : '/avo.jpeg'" class="user-avatar" style="align-items: center;vertical-align: middle;"/>
            <i class="el-icon-caret-bottom" />
          </div>
          <el-dropdown-menu slot="dropdown" class="user-dropdown">
            <el-dropdown-item @click.native="goToProfile">Profile</el-dropdown-item>
            <el-dropdown-item @click.native="goToWishlist">Wishlist</el-dropdown-item>
            <el-dropdown-item @click.native="goToOrder">Order</el-dropdown-item>
            <el-dropdown-item divided @click.native="logout">
              <span style="display: block;">Log Out</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </template>
      <div v-else class="avatar-container">
        <div class="avatar-wrapper-admin" @click="goToLogin">
          <img :src="avatar ? avatar + '?imageView2/1/w/80/h/80' : '/avo.jpeg'" class="user-avatar"/>
        </div>
      </div>
    </div>
    </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { search } from '@/api/common'

export default {
  data() {
    return {
      input: '',
      token: localStorage.getItem('token')
    }
  },
  components: {

  },
  computed: {
    ...mapGetters([
      'avatar'
    ]),
    isLoggedIn() {
      return localStorage.getItem('token') && localStorage.getItem('token') !== 'undefined' && localStorage.getItem('isAdmin')=='false';
    }
  },
  methods: {
    onSearch() {
      const keyword = this.input.trim()
      if (keyword) {
        this.$router.push({ path: '/search', query: { keyword } })
      }
    },
    async logout() {
      localStorage.setItem('token','undefined')
      await this.$store.dispatch('user/logout')
      this.token = localStorage.getItem('token');
      this.$router.push(`/login`);
      this.$message.success('You have been log out')
    },
    goToCart() {
      if (localStorage.getItem('token')=='undefined'|| localStorage.getItem('isAdmin')=='true') {
        this.$router.push(`/login?redirect=${this.$route.fullPath}`);
      } else {
        this.$router.push('/cart');
      }
    },
    goToProfile() {
      if (localStorage.getItem('token')=='undefined') {
        this.$router.push(`/login?redirect=${this.$route.fullPath}`);
      } else {
        this.$router.push('/profile');
      }
    },
    goToWishlist() {
      if (localStorage.getItem('token')=='undefined') {
        this.$router.push(`/login?redirect=${this.$route.fullPath}`);
      } else {
        this.$router.push('/wishlist');
      }
    },
    goToOrder() {
      if (localStorage.getItem('token')=='undefined') {
        this.$router.push(`/login?redirect=${this.$route.fullPath}`);
      } else {
        this.$router.push('/order');
      }
    },
    goToLogin() {
      this.$router.push('/login');
    },
  }
}
</script>

<style lang="scss" scoped>
.navbar {
  height: 70px;
  overflow: hidden;
  position: relative;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0,21,41,.08);
  align-items: center;
   display: flex;

.search-container {
  display: flex;
  align-items: center;
  float: left;
  gap: 10px;
  margin: 0 auto;
}

  .breadcrumb-container {
    float: left;
    align-items: center;
  }

  .right-menu {
    float: right;
    height: 100%;
    line-height: 50px;
    align-items: center;

    &:focus {
      outline: none;
    }

    .right-menu-item {
      display: inline-block;
      padding: 0 8px;
      height: 100%;
      font-size: 18px;
      color: #5a5e66;
      vertical-align: text-bottom;

      &.hover-effect {
        cursor: pointer;
        transition: background .3s;

        &:hover {
          background: rgba(0, 0, 0, .025)
        }
      }
    }

    .avatar-container {
      margin-right: 30px;
      align-items: center;

      .avatar-wrapper-admin {
        margin-top: 20px;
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
            .avatar-wrapper {
        margin-top: 0px;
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
