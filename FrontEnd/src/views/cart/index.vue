<template>
  <div class="checkout-page">
    <h1 class="page-title" style="margin-top: 50px;margin-left:30px;">My Cart</h1>
    <el-card class="box-card" style="padding: 30px; width: 90%; justify-self: center;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <el-button icon="el-icon-arrow-left" @click="$router.back()">Back</el-button>
        <el-button type="primary" size="small" @click="toggleSelectAll">
          {{ allSelected ? 'Deselect All' : 'Select All' }}
        </el-button>
      </div>

      <div
        v-for="item in cart"
        :key="item.item_id"
        class="cart-row"
        style="margin-top: 10px;"
      >
        <el-checkbox
          v-model="selectedIds"
          :label="item._id"
          style="margin-right: 16px;"
        ><br/></el-checkbox>
        <router-link
    :to="`/item/${item._id}`"
    style="display: flex; align-items: center; gap: 24px; flex: 1; text-decoration: none; color: inherit;"
  >
    <img :src="`${baseApi}/photo/${item.image}`" :alt="item.title" class="thumb" />
    <div class="info-block">
      <div class="item-title">{{ item.title }}</div>
      <div class="seller">Sold by {{ item.seller_full_name }}</div>
    </div>
  </router-link>
        <el-input-number
          v-model="item.qty"
          :min="0"
          :max="item.stock"
          size="small"
          class="qty"
          @change="onQtyChange(item)"
        />
        <div class="price">${{ item.price.toFixed(2) }}</div>
        <el-button
          type="text"
          icon="el-icon-delete"
          class="remove"
          @click="removeItem(item)"
        >
          Remove
        </el-button>
      </div>
      <h2 v-if="this.cart.length==0" style="justify-self: center;">Empty Cart</h2>
      <div style="display: flex; align-items: center; gap: 16px; margin: 16px 0; justify-content: space-between;">
        <div style="display: flex;align-items: center;"><h5>Shipping Adress: </h5>
          <el-input
          v-model="shippingAddress"
          placeholder="Enter shipping address"
          style="width: 400px;margin-left: 10px;"
        ></el-input></div>
        <div class="total-wrap" style="margin: 0;float:">
          <span>Total:</span>
          <span class="total-price">${{ selectedTotal.toFixed(2) }}</span>
        </div>
      </div>
      <el-button
        type="primary"
        size="large"
        :disabled="!selectedIds.length || !shippingAddress"
        @click="confirmPurchase"
      >
        Confirm Payment
      </el-button>
    </el-card>
  </div>
</template>

<script>
import axios from 'axios'
import { Message, MessageBox } from 'element-ui'
import { getCart, updateCart } from '@/api/cart'
import { createOrder } from '@/api/order'

export default {
  name: 'CheckoutRowStyle',
  data() {
    return {
      cart: [
        
      ],
      selectedIds: [],
      shippingAddress: ''
    }
  },
  computed: {
    total() {
      return this.cart.reduce((s, p) => s + p.price * p.qty, 0)
    },
    selectedItems() {
      return this.cart.filter(item => this.selectedIds.includes(item._id));
    },
    selectedTotal() {
      return this.selectedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    },
    allSelected() {
      return this.cart.length > 0 && this.selectedIds.length === this.cart.length;
    },
    baseApi() {
      return process.env.VUE_APP_BASE_API;
    }
  },
  created() {
    this.fetchCart()
  },
   methods: {
    selectAll() {
      this.selectedIds = this.cart.map(item => item._id);
    },
    clearAll() {
      this.selectedIds = [];
    },
    toggleSelectAll() {
      if (this.allSelected) {
        this.clearAll();
      } else {
        this.selectAll();
      }
    },
    fetchCart() {
      getCart().then(response => {
        this.cart = response.cart
      })
    },
    onQtyChange(row) {
      if (row.qty === 0) this.removeItem(row)
      else {
        updateCart({ cart: this.cart })
          .then(response => {
            this.cart = response.cart;
          })
      }
    },
    removeItem(row) {
      this.cart = this.cart.filter(p => p._id !== row._id)
      updateCart({ cart: this.cart })
        .then(response => {
          this.cart = response.cart;
        })
    },
    confirmPurchase() {
      MessageBox.confirm(`Pay $${this.selectedTotal.toFixed(2)} to checkout?`, 'Confirm', {
        type: 'warning'
      }).then(() => {
        const orderItems = this.selectedItems.map(item => ({
          phone: item._id,
          title: item.title,
          quantity: item.qty,
          price: item.price,
          image: item.image,
          seller_full_name: item.seller_full_name
        }));
        createOrder({
          user: localStorage.getItem('userId'),
          totalAmount: this.selectedTotal,
          items: orderItems,
          shippingAddress: this.shippingAddress  // TODO: replace with actual shipping address
        })
        .then(() => {
          Message.success('Order created successfully');
        })
        .catch(err => {
          Message.error('Failed to create order');
        });

        Message.success('Checked out successfully');
        const remaining = this.cart.filter(item => !this.selectedIds.includes(item._id));
        updateCart({ cart: remaining })
          .then(response => {
            this.cart = response.cart;
            this.selectedIds = [];
            this.$router.push('/');
          });
      });
    }
  },
}
</script>

<style scoped>
.page-title {
  font-size: 48px;
  font-weight: 700;
  margin: 10px 0 24px;
}
.cart-row {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 24px;
  border: 1px solid #e0e0e0;
  margin-bottom: 16px;
}
.thumb {
  width: 100px;
  height: 100px;
  object-fit: contain;
}
.info-block {
  flex: 1 1 auto;
}
.item-title {
  font-size: 20px;
  font-weight: 600;
  line-height: 26px;
}
.seller {
  color: #757575;
  margin-top: 6px;
}
.qty {
  width: 100px;
}
.price {
  font-size: 20px;
  font-weight: 600;
  width: 120px;
  text-align: right;
}
.remove {
  font-weight: 700;
  color: #000;
}
.total-wrap {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  font-size: 22px;
  font-weight: 600;
  margin: 32px 0 16px;
}
.total-price {
  background: #ffeb3b;
  border: 2px solid #000;
  padding: 4px 12px;
}
</style>