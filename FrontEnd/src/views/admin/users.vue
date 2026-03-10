<template>
  <div class="user-management-page">
    <h1 class="page-title">User Management</h1>

    <el-card class="box-card" style="padding: 30px; width: 90%; margin: 0 auto;">
      <div class="top-bar">
        <el-input v-model="search" placeholder="Search by name or email" style="width: 300px;" clearable />
        <!-- <el-button type="primary" icon="el-icon-search" @click="onSearch" style="margin-left: 20px;">Search</el-button> -->
        <el-button
          type="text" size="small"
          @click="setSort('registrationDate')"
          style="margin-left: 16px; font-size: 16px"
        >
          Registered
          <i
            :class="sortKey==='registrationDate'
             ? (sortOrder==='ascending' ? 'el-icon-arrow-up' : 'el-icon-arrow-down')
             : 'el-icon-s-operation'"
          ></i>
        </el-button>
        <el-button
          type="text" size="small"
          @click="setSort('lastLogin')"
          style="margin-left: 8px; font-size: 16px"
        >
          Last Login
          <i
            :class="sortKey==='lastLogin'
            ? (sortOrder==='ascending' ? 'el-icon-arrow-up' : 'el-icon-arrow-down')
             : 'el-icon-s-operation'"
          ></i>
        </el-button>
      </div>

      <div v-for="user in paginatedUsers" :key="user.id" class="user-row">
        <div class="info-block">
          <div class="item-title">{{ user.fullName }}</div>
          <div class="sub-info">{{ user.email }}</div>
          <div class="sub-info">Last login: {{ formatTime(user.lastLogin) }}</div>
          <div class="sub-info">Registered: {{ formatTime(user.registrationDate) }}</div>
        </div>

        <div class="action-buttons">
          <el-button type="primary" size="mini" plain @click="viewListings(user)">Listings</el-button>
          <el-button type="primary" size="mini" plain @click="viewReviews(user)">Reviews</el-button>
          <el-button type="primary" size="mini"  @click="openEditDialog(user)">Edit</el-button>
          <el-switch
            v-model="user.disabled"
            active-text="Disable"
            inactive-text="Enable"
            @change="toggleDisable(user.id, !user.disabled)"
          />

          <!-- <el-button type="warning" size="mini" plain @click="disableUser(user)"
            v-if="!user.disabled">Disable</el-button> -->
          <el-button type="danger" size="mini"  @click="deleteUser(user)">Delete</el-button>
        </div>
      </div>

      <el-pagination
        layout="prev, pager, next"
        :total="totalFilteredUsers"
        :page-size="pageSize"
        :current-page="currentPage"
        @current-change="handlePageChange"
        style="margin-top: 24px; text-align: center"
      />
    </el-card>

    <el-dialog
      title="Edit User"
      :visible.sync="editDialogVisible"
      width="30%"
    >
      <el-form :model="editForm" label-width="120px">
        <el-form-item label="First Name">
          <el-input v-model="editForm.firstName" />
        </el-form-item>
        <el-form-item label="Last Name">
          <el-input v-model="editForm.lastName" />
        </el-form-item>
        <el-form-item label="Email">
          <el-input v-model="editForm.email" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="editDialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="saveUser">Save</el-button>
      </span>
    </el-dialog>

    <el-dialog
      :visible.sync="listingsDialogVisible"
      :title="listingDialogTitle"
      width="60%"
    >
      <el-table :data="userListings" border style="width:100%">
        <el-table-column prop="title" label="Title" />
        <el-table-column prop="price" label="Price" width="100" />
        <el-table-column prop="stock" label="Stock" width="80" />
        <el-table-column
          prop="disabled"
          label="Enabled"
          width="100"
        >
          <template slot-scope="{ row }">
            {{ row.disabled ? 'No' : 'Yes' }}
          </template>
        </el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button @click="listingsDialogVisible = false">Close</el-button>
      </span>
    </el-dialog>

    <el-dialog
      :visible.sync="reviewsDialogVisible"
      :title="reviewDialogTitle"
      width="60%"
    >
      <el-table :data="userReviews" border style="width:100%">
        <el-table-column prop="listingTitle" label="Listing" />
        <el-table-column prop="rating" label="Rating" width="90">
          <template slot-scope="{ row }">
            <el-rate :value="row.rating" disabled show-score size="small" />
          </template>
        </el-table-column>
        <el-table-column prop="comment" label="Comment" />
        <el-table-column prop="hidden" label="Hidden" width="80">
          <template slot-scope="{ row }">
            {{ row.hidden ? 'Yes' : 'No' }}
          </template>
        </el-table-column>
      </el-table>
      <span slot="footer" class="dialog-footer">
        <el-button @click="reviewsDialogVisible = false">Close</el-button>
      </span>
    </el-dialog>

  </div>
</template>

<script>
import {
  getAllUsers,
  updateUser,
  disableUser,
  deleteUser,
  getUserListings,
  getUserReviews
} from '@/api/admin'
export default {
  name: 'UserManagementPage',
  data() {
    return {
      search: '',
      users: [
        // { id: 1, fullName: 'Alice Johnson', email: 'alice@example.com', lastLogin: '2025-05-16T12:30:00Z', disabled: false },
        // { id: 2, fullName: 'Bob Smith', email: 'bob@example.com', lastLogin: '2025-05-17T08:45:00Z', disabled: true },
      ],
      editDialogVisible: false,
      editForm: {
        id: '',
        firstName: '',
        lastName: '',
        email: ''
      },
      // Listings dialog
      listingsDialogVisible: false,
      listingDialogTitle: '',
      userListings: [],

      // Reviews dialog
      reviewsDialogVisible: false,
      reviewDialogTitle: '',
      userReviews: [],

      sortKey: '',
      sortOrder: '',

      currentPage: 1,
      pageSize: 5,
    }
  },
  computed: {
    filteredRawUsers() {
      const keyword = this.search.trim().toLowerCase();
      if (!keyword) return this.users;
      return this.users.filter(u =>
        u.fullName.toLowerCase().includes(keyword) ||
        u.email.toLowerCase().includes(keyword)
      );
    },
    sortedUsers() {
      if (!this.sortKey || !this.sortOrder) {
        return this.filteredRawUsers;
      }
      const dir = this.sortOrder === 'ascending' ? 1 : -1;
      return [...this.filteredRawUsers].sort((a, b) => {
        let tA = new Date(a[this.sortKey]).getTime();
        let tB = new Date(b[this.sortKey]).getTime();
        if (isNaN(tA)) tA = 0;
        if (isNaN(tB)) tB = 0;
        return (tA - tB) * dir;
      });
    },
    paginatedUsers() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return this.sortedUsers.slice(start, end);
    },
    totalFilteredUsers() {
      return this.sortedUsers.length;
    }
  },
  created() {
    this.fetchUsers()
  },
  watch: {
    search() {
      this.currentPage = 1;
    }
  },
  methods: {
    handleSortChange({ prop, order }) {
      this.sortKey   = prop;
      this.sortOrder = order;
    },
    setSort(key) {
      if (this.sortKey === key) {
        this.sortOrder = this.sortOrder === 'ascending' ? 'descending' : 'ascending'
      } else {
        this.sortKey   = key
        this.sortOrder = 'ascending'
      }
      this.currentPage = 1
    },
    async fetchUsers() {
      try {
        const res = await getAllUsers({ search: this.search });
        console.log(res)
        this.users = res.map(u => ({
          id:        u._id,
          fullName:  `${u.firstName} ${u.lastName}`,
          email:     u.email,
          lastLogin: u.lastLogin,
          registrationDate: u.createdAt,
          disabled:  !u.active
        }));
      } catch (err) {
        console.error('fetchUsers error', err);
        this.$message.error('Fail to retrieve user list' + (err.message || err));
      }
    },

    formatTime(time) {
      return new Date(time).toLocaleString()
    },

    async viewListings(user) {
      try {
        const resp = await getUserListings(user.id)
        this.userListings = resp.listings || []
        this.listingDialogTitle = `${user.fullName} — Listings`
        this.listingsDialogVisible = true
      } catch (err) {
        console.error(err)
        this.$message.error('Failed to load user listings')
      }
    },

    async viewReviews(user) {
      try {
        const resp = await getUserReviews(user.id)
        this.userReviews = resp.reviews || []
        this.reviewDialogTitle = `${user.fullName} — Reviews`
        this.reviewsDialogVisible = true
      } catch (err) {
        console.error(err)
        this.$message.error('Failed to load user reviews')
      }
    },

    openEditDialog(user) {
      this.editForm = {
        id:        user.id,
        firstName: user.firstName,
        lastName:  user.lastName,
        email:     user.email
      }
      this.editDialogVisible = true
    },

    async saveUser() {
      try {
        const { id, firstName, lastName, email } = this.editForm
        await updateUser(id, { firstName, lastName, email })
        this.$message.success('User updated')
        this.editDialogVisible = false
        this.fetchUsers()
      } catch (err) {
        console.error('saveUser error', err)
        this.$message.error('Save wrong：' + err.message)
      }
    },

    async toggleDisable(userId, active) {
      try {
        console.log('Calling toggleUserActive', userId, { active })
        await disableUser(userId, active)
        this.$message.success(`User has been ${active ? 'enabled' : 'disabled'}`)
        this.fetchUsers()
      } catch (err) {
        console.error('toggleActive error', err)
        this.$message.error('Failed to update user status')
      }
    },

    async deleteUser(user) {
      try {
        await deleteUser(user.id)
        this.users = this.users.filter(u => u.id !== user.id)
        this.$message.error(`${user.fullName} deleted`)
      } catch (err) {
        console.error(err)
        this.$message.error('Deleted unsuccessfully')
      }
    },
    handlePageChange(newPage) {
      this.currentPage = newPage;
    },
    handleSizeChange(newSize) {
      this.pageSize = newSize;
      this.currentPage = 1;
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
