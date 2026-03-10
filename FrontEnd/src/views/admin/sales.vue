<template>
  <div class="sales-log-page">
    <h1 class="page-title">Sales & Activity Logs</h1>

    <el-card class="box-card" style="padding: 30px; width: 95%; margin: 0 auto;">
      <el-alert
        v-if="error"
        :title="error"
        type="error"
        show-icon
        :closable="true"
        @close="error = ''"
        style="margin-bottom: 20px;"
      />

      <el-button type="primary" icon="el-icon-download" @click="exportToCSV" style="margin-bottom: 20px;">
        Export CSV
      </el-button>
      <el-button type="success" icon="el-icon-document" @click="exportToJSON" style="margin-left: 10px; margin-bottom: 20px;">
        Export JSON
      </el-button>
      <el-input
        v-model="search"
        placeholder="Search by buyer, product title, order id, or seller"
        clearable
        style="width: 300px; margin-bottom: 20px; margin-left: 10px;"
        @input="onSearch"
      />

      <div v-loading="loading">
        <div v-for="order in paginatedOrders" :key="order.id" class="order-block">
          <div class="order-header">
            <span><b>Order ID:</b> {{ order.id }}</span>
            <span><b>Buyer:</b> {{ order.buyer }}</span>
            <span><b>Order Time:</b> {{ formatTime(order.time) }}</span>
            <span><b>Total:</b> ${{ (order.total).toFixed(2) }}</span>
            <span style="font-weight: 600;"><b>Status:</b> {{ order.status }}</span>
          </div>


          <div
            v-for="item in order.items"
            :key="item._id"
            class="item-row"
          >
            <img :src="`${baseApi}/photo/${item.image}`" :alt="item.title" class="thumb" />
            <div class="info-block">
              <div class="item-title">{{ item.title }}</div>
              <div class="seller">Sold by {{ item.seller_full_name }}</div>
            </div>
            <div class="qty">x{{ item.qty }}</div>
            <div class="price">${{ (item.price * item.qty).toFixed(2) }}</div>
          </div>
        </div>
      </div>
      <el-pagination
            style="margin-top: 30px; text-align: center"
            layout="prev, pager, next"
            :page-size="pageSize"
            :current-page="currentPage"
            :total="filteredOrders.length"
            @current-change="handlePageChange"
      />
    </el-card>
  </div>
</template>

<script>
import { getSalesLogs } from '@/api/admin';

export default {
  name: 'SalesLogPage',
  data() {
    return {
      orders: [],
      loading: false,
      error: '',
      search: '',
      currentPage: 1,
      pageSize: 5,
    }
  },
  created() {
    this.fetchSalesLogs();
  },
  methods: {
    onSearch() {
      this.currentPage = 1;
    },
    async fetchSalesLogs() {
      this.loading = true;
      this.error = '';
      try {
        const response = await getSalesLogs();
        console.log('sales logs', response)
        this.orders = response.map(order => ({
          id: order.id || '',
          buyer: order.buyerName,
          time: order.timestamp,
          total: order.totalAmount,
          status: order.status,
          items: order.items.map(item => ({
            title: item.phoneTitle,
            qty: item.quantity,
            price: item.price,
            seller_full_name: item.seller_full_name || '',
            image: item.image || ''
          }))
        }));
      } catch (error) {
        console.error('Error fetching sales logs:', error);
        this.error = 'Failed to load sales logs. Please try again later.';
      } finally {
        this.loading = false;
      }
    },
    handlePageChange(newPage) {
      this.currentPage = newPage;
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    formatTime(dateStr) {
      const date = new Date(dateStr)
      return date.toLocaleString()
    },
    getTotal(items) {
      return items.reduce((sum, i) => sum + i.price * i.qty, 0)
    },
    exportToCSV() {
      const rows = this.orders.map(order => {
        return order.items.map(item => {
          return {
            order_id: order.id,
            buyer: order.buyer,
            time: this.formatTime(order.time),
            item_title: item.title,
            item_qty: item.qty,
            item_price: item.price,
            total: item.price * item.qty
          }
        })
      }).flat()

      const csvContent = [
        Object.keys(rows[0]).join(','),
        ...rows.map(row => Object.values(row).join(','))
      ].join('\n')

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = 'sales_log.csv'
      link.click()
    },
    exportToJSON() {
      const blob = new Blob([JSON.stringify(this.orders, null, 2)], { type: 'application/json' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = 'sales_log.json'
      link.click()
    }
  },
  computed: {
    baseApi() {
      return process.env.VUE_APP_BASE_API;
    },
    filteredOrders() {
      const keyword = this.search.toLowerCase().trim()
      if (!keyword) return this.orders

      return this.orders.filter(order => {
        const buyerMatch = order.buyer?.toLowerCase().includes(keyword)
        const orderIdMatch = order.id?.toLowerCase().includes(keyword)
        const itemMatch = order.items?.some(item =>
          item.title?.toLowerCase().includes(keyword) ||
          item.seller_full_name?.toLowerCase().includes(keyword)
        )
        return buyerMatch || orderIdMatch || itemMatch
      })
    },
    paginatedOrders() {
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return this.filteredOrders.slice(start, end)
    }
  },
}
</script>

<style scoped>
.sales-log-page {
  padding: 24px;
  min-height: 100vh;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  margin: 0px 0 32px 20px;
  color: #2c3e50;
}

.order-block {
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);
  padding: 20px 24px;
  margin-bottom: 30px;
  transition: box-shadow 0.2s;
}

.order-block:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.order-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  font-size: 15px;
  font-weight: 500;
  margin-bottom: 16px;
  color: #555;
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 10px;
}

.order-header span {
  margin-right: 20px;
  margin-bottom: 8px;
}

.item-row {
  display: flex;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
  gap: 20px;
}

.thumb {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: 6px;
  background-color: #fafafa;
}

.info-block {
  flex: 1;
}

.item-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 4px;
  color: #333;
}

.seller {
  color: #888;
  font-size: 13px;
}

.qty {
  width: 50px;
  text-align: center;
  font-size: 15px;
  color: #333;
}

.price {
  font-size: 16px;
  font-weight: 600;
  width: 100px;
  text-align: right;
  color: #2ecc71;
}
</style>