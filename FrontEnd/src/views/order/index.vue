<template>
  <div class="order-page">
    <h1 class="page-title">My Orders</h1>

    <el-card class="box-card" style="padding: 30px; width: 90%; margin: 0 auto;">
      <h2 v-if="this.orders.length==0" style="justify-self: center;">No Order History</h2>
      <div v-for="order in orders" :key="order.id" class="order-block">
        <div class="order-header">
          <span><b>Order ID:</b> {{ order.id }}</span>
          <span><b>Order Time:</b> {{ formatTime(order.time) }}</span>
          <span><b>Total:</b> ${{ order.total.toFixed(2) }}</span>
        </div>
        <div class="shipping-address">
          <b>Shipping Address: {{ order.adress }}</b> 
        </div>

        <div v-for="item in order.items" :key="item._id" class="cart-row">
          <router-link :to="`/item/${item._id}`" class="card-link">
            <img :src="`${baseApi}/photo/${item.image}`" :alt="item.title" class="thumb" />
            <div class="info-block">
              <div class="item-title">{{ item.title }}</div>
              <div class="seller">Sold by {{ item.seller_full_name }}</div>
            </div>
          </router-link>

          <el-tag
            class="status-tag"
            :style="{ backgroundColor: statusColor(item.status), color: '#fff', border: 'none' }"
          >
            {{ item.status }}
          </el-tag>

          <div class="qty">x{{ item.qty }}</div>
          <div class="price">${{ (item.price * item.qty).toFixed(2) }}</div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script>
import { getAllOrders} from '@/api/order'
export default {
  name: 'OrderPage',
  data() {
    return {
      orders: []
    }
  },
  created() {
    this.fetchOrder()
  },
  methods: {
    fetchOrder() {
      const userId = localStorage.getItem('userId')
    getAllOrders(userId)
    .then(response => {
      this.orders = response.sort((a, b) => new Date(b.time) - new Date(a.time));
      console.log(response)
    })
    },
    formatTime(dateStr) {
      const date = new Date(dateStr)
      return date.toLocaleString()
    },
    statusColor(status) {
      switch (status) {
        case 'Delivered': return '#4caf50'   // green
        case 'Shipped': return '#2196f3'     // blue
        case 'Processing': return '#ff9800'  // orange
        case 'Cancelled': return '#9e9e9e'   // grey
        default: return '#607d8b'            // default dark grey
      }
    }
  },
  computed: {
    baseApi() {
      return process.env.VUE_APP_BASE_API;
    }
  },
}
</script>

<style scoped>
.page-title {
  font-size: 48px;
  font-weight: 700;
  margin: 40px 0 24px 50px;
}
.order-block {
  border: 1px solid #e0e0e0;
  padding: 16px;
  margin-bottom: 24px;
}
.order-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  font-weight: 600;
}
.shipping-address {
  margin-bottom: 16px;
  font-size: 16px;
}
.cart-row {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 12px 0;
  border-top: 1px solid #f0f0f0;
}
.card-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  color: inherit;
  flex: 1;
}
.thumb {
  width: 100px;
  height: 100px;
  object-fit: contain;
}
.info-block {
  flex: 1;
  margin-left: 30px;
}
.item-title {
  font-size: 18px;
  font-weight: 600;
}
.seller {
  color: #757575;
  margin-top: 4px;
}
.status-tag {
  width: 100px;
  text-align: center;
}
.qty {
  width: 60px;
  text-align: center;
  font-size: 16px;
}
.price {
  font-size: 18px;
  font-weight: 600;
  width: 100px;
  text-align: right;
}
</style>