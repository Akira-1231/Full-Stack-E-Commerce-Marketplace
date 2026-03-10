<template>
  <div class="user-management-page">
    <h1 class="page-title">Admin Management</h1>

    <el-card class="box-card" style="padding: 30px; width: 90%; margin: 0 auto;">
      <div class="top-bar">
        <el-input v-model="search" placeholder="Search by name or email" style="width: 300px;" clearable />
        <!-- <el-button type="primary" icon="el-icon-search" @click="onSearch" style="margin-left: 20px;">Search</el-button> -->
      </div>

      <div v-for="user in filteredUsers" :key="user.id" class="user-row">
        <div class="info-block">
          <div class="item-title">{{ user.fullName }}</div>
          <div class="sub-info">{{ user.email }}</div>
          <div class="sub-info">Last login: {{ formatTime(user.lastLogin) }}</div>
        </div>

        <div class="action-buttons">
          <el-button type="primary" size="mini"  @click="editUser(user)">Edit</el-button>
          <el-switch v-model="user.disabled" 
            active-text="Enable" inactive-text="Disable" />
          <!-- <el-button type="warning" size="mini" plain @click="disableUser(user)"
            v-if="!user.disabled">Disable</el-button> -->
          <el-button type="danger" size="mini"  @click="deleteUser(user)">Delete</el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'UserManagementPage',
  data() {
    return {
      search: '',
      users: [
        { id: 1, fullName: 'Alice Johnson', email: 'alice@example.com', lastLogin: '2025-05-16T12:30:00Z', disabled: false },
        { id: 2, fullName: 'Bob Smith', email: 'bob@example.com', lastLogin: '2025-05-17T08:45:00Z', disabled: true },
      ]
    }
  },
  computed: {
    filteredUsers() {
      const keyword = this.search.trim().toLowerCase()
      if (!keyword) return this.users
      return this.users.filter(u =>
        u.fullName.toLowerCase().includes(keyword) ||
        u.email.toLowerCase().includes(keyword)
      )
    }
  },
  methods: {
    onSearch() {
      const keyword = this.input.trim()
      if (keyword) {
        this.$router.push({ path: '/search', query: { keyword } })
      }
    },
    formatTime(time) {
      return new Date(time).toLocaleString()
    },
    viewListings(user) {
      this.$message(`Viewing listings of ${user.fullName}`)
    },
    viewReviews(user) {
      this.$message(`Viewing reviews by ${user.fullName}`)
    },
    editUser(user) {
      this.$message(`Editing user ${user.fullName}`)
    },
    disableUser(user) {
      user.disabled = true
      this.$message.warning(`${user.fullName} has been disabled`)
    },
    deleteUser(user) {
      this.users = this.users.filter(u => u.id !== user.id)
      this.$message.error(`${user.fullName} has been deleted`)
    }
  }
}
</script>

<style scoped>
.page-title {
  font-size: 48px;
  font-weight: 700;
  margin: 0px 0 24px 50px;
}

.top-bar {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 20px;
}

.user-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 0;
  border-bottom: 1px solid #eee;
}

.info-block {
  flex: 1;
}

.item-title {
  font-size: 18px;
  font-weight: 600;
}

.sub-info {
  color: #888;
  margin-top: 4px;
}

.action-buttons {
  display: flex;
  gap: 10px;
  align-items: center;
}
</style>
