<template>
  <div class="listing-management-page">
    <h1 class="page-title">Listing Management</h1>

    <el-card class="box-card" style="padding: 30px; width: 90%; margin: 0 auto">
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 24px">
        <el-input v-model="search" placeholder="Search by title or brand" style="width: 300px" clearable />
        <!-- <el-button type="primary" icon="el-icon-search" @click="handleSearch">Search</el-button> -->
      </div>

      <div class="listing-header">
        <div class="col listing">Listing</div>
        <div class="col stock" @click="setSort('stock')">
          Stock
          <i
            :class="
        sortKey === 'stock'
          ? (sortOrder === 'ascending' ? 'el-icon-arrow-up' : 'el-icon-arrow-down')
          : 'el-icon-s-operation'
      "
          ></i>
        </div>
        <div class="col price" @click="setSort('price')">
          Price
          <i
            :class="
        sortKey === 'price'
          ? (sortOrder === 'ascending' ? 'el-icon-arrow-up' : 'el-icon-arrow-down')
          : 'el-icon-s-operation'
      "
          ></i>
        </div>
        <div class="col actions">Actions</div>
      </div>

      <div v-for="listing in paginatedListings" :key="listing.id" class="listing-row">
        <img :src="`${baseApi}/photo/${listing.image}`" class="thumb" />
        <div class="info-block">
          <div class="item-title">{{ listing.title }}</div>
          <div class="meta">Brand: {{ listing.brand }} | Seller: {{ listing.seller }}</div>
        </div>
        <div class="col stock">{{ listing.stock }}</div>
        <div class="col price">${{ listing.price.toFixed(2) }}</div>
        <el-button size="mini" type="primary" @click="openEditDialog(listing)">Edit</el-button>
        <el-switch
          v-model="listing.enabled"
          active-text="Enable"
          inactive-text="Disable"
          @change="toggleEnabled(listing.id, $event)"
        />
        <el-button size="mini" type="danger" @click="deleteListing(listing)">Delete</el-button>
      </div>

      <el-pagination
        layout="prev, pager, next"
        :total="totalListings"
        :page-size="pageSize"
        :current-page="currentPage"
        @current-change="handlePageChange"
        style="margin-top: 24px; text-align: center"
      />
    </el-card>

    <el-dialog title="Edit Listing" :visible.sync="editDialogVisible">
      <el-form :model="editForm" label-width="100px">
        <el-form-item label="Title">
          <el-input v-model="editForm.title" />
        </el-form-item>
        <el-form-item label="Brand">
          <el-input v-model="editForm.brand" />
        </el-form-item>
        <el-form-item label="Price">
          <el-input-number v-model="editForm.price" :min="0" />
        </el-form-item>
        <el-form-item label="Stock">
          <el-input-number v-model="editForm.stock" :min="0" />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="editDialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="saveListing">Save</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import {
  getAllListings,
  updateListing,
  disableListing,
  deleteListing
} from '@/api/admin'
export default {
  name: 'ListingManagement',
  data() {
    return {
      search: '',
      editDialogVisible: false,
      editForm: {},
      listings: [],
      sortKey: '',
      sortOrder: '',
      currentPage: 1,
      pageSize: 5,
    }
  },
  computed: {
    // filteredListings() {
    //   const s = this.search.toLowerCase()
    //   return this.listings.filter(
    //     l => l.title.toLowerCase().includes(s) || l.brand.toLowerCase().includes(s)
    //   )
    // },
    filteredListings() {
      const s = this.search.toLowerCase();
      const filtered = this.listings.filter(
        l => l.title.toLowerCase().includes(s) || l.brand.toLowerCase().includes(s)
      );
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return filtered.slice(start, end);
    },
    filteredRawListings() {
      const s = this.search.toLowerCase();
      return this.listings.filter(
        l => l.title.toLowerCase().includes(s)
          || l.brand.toLowerCase().includes(s)
      );
    },
    sortedListings() {
      if (!this.sortKey || !this.sortOrder) {
        return this.filteredRawListings;
      }
      const dir = this.sortOrder === 'ascending' ? 1 : -1;
      return [...this.filteredRawListings].sort((a, b) =>
        (a[this.sortKey] - b[this.sortKey]) * dir
      );
    },
    paginatedListings() {
      const start = (this.currentPage - 1) * this.pageSize;
      return this.sortedListings.slice(start, start + this.pageSize);
    },
    baseApi() {
      return process.env.VUE_APP_BASE_API;
    },
    totalListings() {
      const s = this.search.toLowerCase();
      return this.listings.filter(
        l => l.title.toLowerCase().includes(s) || l.brand.toLowerCase().includes(s)
      ).length;
    }
  },
  created() {
    this.fetch()
  },
  watch: {
    search() {
      this.currentPage = 1;
    }
  },
  methods: {
    async fetch() {
      this.loading = true
      try {
        const params = {
          page: this.page,
          size: this.size,
          q:    this.search
        }
        const res = await getAllListings(params)

        const items = Array.isArray(res) ? res : (res.items || [])

        this.listings = items.map(item => {
          const sellerObj = item.seller

          return {
            id:      item._id,
            title:   item.title,
            brand:   item.brand,
            price:   item.price,
            stock:   item.stock,
            seller:  sellerObj && sellerObj.firstName
              ? `${sellerObj.firstName} ${sellerObj.lastName}`
              : '-',
            image:   item.image,
            enabled: !item.disabled
          }
        })

        this.total = res.total ?? this.listings.length

      } catch (err) {
        console.error('fetch listings error:', err)
        this.$message.error('Failed to load listings: ' + err.message)
      } finally {
        this.loading = false
      }
    },

    openEditDialog(listing) {
      this.editForm = { ...listing }
      this.editDialogVisible = true
    },

    setSort(key) {
      if (this.sortKey === key) {
        this.sortOrder = this.sortOrder === 'ascending' ? 'descending' : 'ascending';
      } else {
        this.sortKey   = key;
        this.sortOrder = 'ascending';
      }
      this.currentPage = 1;
    },

    async saveListing() {
      const payload = {
        title: this.editForm.title,
        brand: this.editForm.brand,
        price: this.editForm.price,
        stock: this.editForm.stock
      }
      await updateListing(this.editForm.id, payload)
      this.$message.success('Listing updated')
      this.editDialogVisible = false
      this.fetch()
    },


    async deleteListing(listing) {
      await this.$confirm('Are you sure to delete this listing?', 'Warning', { type: 'warning' })
      await deleteListing(listing.id)
      this.$message.success('Deleted successfully')
      this.fetch()
    },

    async toggleEnabled(listingId, enabled) {
      try {

        const disabled = !enabled
        console.log('Calling disableListing', listingId, { disabled })
        await disableListing(listingId, disabled)
        this.$message.success('Status updated')
        this.fetch()
      } catch (err) {
        console.error('toggleEnabled error', err)
        this.$message.error('Failed to update status')
      }
    },
    handlePageChange(page) {
      this.currentPage = page;
    },
  }
}
</script>

<style scoped>
.page-title {
  font-size: 48px;
  font-weight: 700;
  margin: 0px 0 24px 50px;
}
.listing-row {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 16px 0;
  border-top: 1px solid #f0f0f0;
}
.thumb {
  width: 100px;
  height: 100px;
  object-fit: contain;
}
.info-block {
  flex: 1;
}
.item-title {
  font-size: 18px;
  font-weight: 600;
}
.meta {
  color: #757575;
  margin-top: 4px;
}
.price,
.stock {
  font-size: 16px;
  font-weight: 600;
  width: 100px;
  text-align: center;
}
.listing-header {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #eee;
  padding: 8px 0;
  color: #999;
  font-weight: 600;
  margin-bottom: 16px;
}
.listing-header .listing  { flex: 5.4; text-align: center}
.listing-header .stock    { flex: 1; text-align: center; cursor: pointer; }
.listing-header .price    { flex: 1; text-align: center; cursor: pointer; }
.listing-header .actions  { flex: 2.6; text-align: center; }

.listing-row .info-block { flex: 6; }

.listing-row {
  gap: 24px; /* 覆盖你原来的 gap:24px */
  padding: 8px 0; /* 可根据需要微调 */
  border-top: none; /* 覆盖原来的 border-top */
  border-bottom: 1px solid #eee;
}

/* Stock / Price 列同样按比例 1 */
.listing-row .stock       { flex: 1; text-align: center; }
.listing-row .price       { flex: 1; text-align: center; }

/* Actions 列占比 2，且按钮之间加点间距 */
.listing-row .actions     { flex: 2; text-align: center; }
.listing-row .actions > * { margin: 0 4px; }

</style>
