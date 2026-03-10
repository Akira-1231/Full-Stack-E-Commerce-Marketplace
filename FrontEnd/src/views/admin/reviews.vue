<template>
  <div class="review-moderation-page">
    <h1 class="page-title">Review & Comment Moderation</h1>

    <el-card class="box-card" style="padding: 30px; width: 90%; margin: 0 auto;">
      <div class="search-bar">
        <el-input
          v-model="search"
          placeholder="Search by user, content, or listing"
          clearable
          style="width: 300px; margin-right: 16px"
          @input="onSearch"
        />
        <!-- <el-button type="primary" icon="el-icon-search" @click="onSearch">Search</el-button> -->
      </div>

      <el-table :data="paginatedReviews" @sort-change="handleSortChange" default-sort="{ prop: sortKey, order: sortOrder }" style="margin-top: 20px; font-size: 16px">
        <el-table-column label="Listing" prop="listingTitle" sortable>
          <template #default="{ row }">
            <router-link :to="`/item/${row.listingId}`" class="listing-link">
              {{ row.listingTitle }}
            </router-link>
          </template>
        </el-table-column>

        <el-table-column label="Reviewer" prop="reviewer" width="200" sortable/>

        <el-table-column label="Rating" prop="rating" width="150" sortable>
          <template #default="{ row }">
            <el-rate :value="row.rating" disabled show-score />
          </template>
        </el-table-column>

        <el-table-column label="Comment" prop="comment" sortable>
          <template #default="{ row }">
            <span :style="{ color: row.hidden ? '#999' : '#000' }">
              {{ row.comment }}
            </span>
          </template>
        </el-table-column>

        <el-table-column label="Hidden?" width="120">
          <template #default="{ row }">
            <el-switch
              v-model="row.hidden"

              @change="toggleVisibility(row)"
            />
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        style="margin-top: 20px; text-align: center"
        :current-page="page"
        :page-size="pageSize"
        :total="filteredComments.length"
        layout="prev, pager, next"
        @current-change="handlePageChange"
      />
    </el-card>
  </div>
</template>

<script>
import {
  getAllReviews,
  searchReviews,
  toggleReview
} from '@/api/admin'

export default {
  data() {
    return {
      search: '',
      page: 1,
      pageSize: 5,
      comments: [],
      sortKey: 'rating',
      sortOrder: 'descending',
    }
  },
  async created() {
    await this.fetchReviews()
  },
  methods: {
    handleSortChange({ prop, order }) {
           this.sortKey   = prop
           this.sortOrder = order
           this.page      = 1
    },
    async fetchReviews() {
      try {

        const resp = await getAllReviews()
        const data = resp.data ?? resp
        const raw  = Array.isArray(data) ? data : []

        this.comments = raw.map(r => ({
          _id:           r._id,
          reviewer:      r.reviewer && r.reviewer.firstName
            ? `${r.reviewer.firstName} ${r.reviewer.lastName}`
            : '-',
          listingId:     r.listing._id,
          listingTitle:  r.listing.title,
          rating:        r.rating,
          comment:       r.comment,
          hidden:        r.hidden ?? false
        }))
      } catch (err) {
        console.error('fetchReviews error', err)
        this.$message.error('Failed to load reviews: ' + err.message)
      }
    },

    onSearch() {
      this.page = 1
    },

    async toggleVisibility(row) {
      try {
        console.log(row)
        await toggleReview(row._id)
        this.$message.success(
          `Comment is now ${row.hidden ? 'hidden' : 'visible'}`
        )
      } catch (err) {
        console.error('toggleVisibility error', err)
        this.$message.error('Failed to toggle visibility')

        row.hidden = !row.hidden
      }
    },

    handlePageChange(p) {
      this.page = p
    }
  },
  computed: {
    filteredComments() {
      const kw = (this.search || '').toLowerCase()
      return this.comments
        .filter(c => {
          const rv = (c.reviewer      || '').toLowerCase()
          const cm = (c.comment       || '').toLowerCase()
          const tl = (c.listingTitle || '').toLowerCase()
          return rv.includes(kw) || cm.includes(kw) || tl.includes(kw)
        })
    },
    sortedComments() {
      // 还没点击排序，或者 order 为空时，直接返回过滤后的
      if (!this.sortKey || !this.sortOrder) {
        return this.filteredComments
      }
      const dir = this.sortOrder === 'ascending' ? 1 : -1
      return [...this.filteredComments].sort((a, b) => {
        const vA = a[this.sortKey]
        const vB = b[this.sortKey]
        // 数字排序
        if (typeof vA === 'number' && typeof vB === 'number') {
          return (vA - vB) * dir
        }
        // 字符串排序
        return String(vA).localeCompare(String(vB)) * dir
      })
    },
    paginatedReviews() {
      const start = (this.page - 1) * this.pageSize
      return this.sortedComments.slice(start, start + this.pageSize)
    }
  }
}
</script>

<style scoped>
.page-title {
  font-size: 48px;
  font-weight: 700;
  margin: 0 0 24px 50px;
}
.search-bar {
  display: flex;
  align-items: center;
}
.listing-link {
  font-weight: 600;
  color: #409EFF;
  text-decoration: none;
}
.listing-link:hover {
  text-decoration: underline;
}

</style>
