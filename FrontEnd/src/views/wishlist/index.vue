<template>
  <div class="wishlist-page">
    <h1 class="page-title" style="margin-top: 50px;margin-left:30px;">Wishlist</h1>
    <el-card class="box-card" style="padding: 30px; width: 90%; justify-self: center;">
      <el-button icon="el-icon-arrow-left" @click="$router.back()">Back</el-button>

      <div
        v-for="item in wishlist"
        :key="item._id"
        class="wishlist-row"
        style="margin-top: 10px;"
      >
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
      <h2 v-if="this.wishlist.length==0" style="justify-self: center;">Empty Wishlist</h2>
    </el-card>
  </div>
</template>

<script>
import axios from 'axios'
import { Message, MessageBox } from 'element-ui'
import { getWishlist, updateWishlist } from '@/api/wishlist';

export default {
  name: 'wishlistRowStyle',
  data() {
    return {
      wishlist: []
    }
  },
  computed: {
    total() {
      return this.wishlist.reduce((s, p) => s + p.price * p.qty, 0)
    },
    baseApi() {
      return process.env.VUE_APP_BASE_API;
    }
  },
  created() {
    this.fetchWishlist()
  },
   methods: {
    fetchWishlist() {
      getWishlist().then(response => {
        this.wishlist = response.wishlist
        console.log(response.wishlist)
      })
    },
    removeItem(row) {
      this.wishlist = this.wishlist.filter(p => p._id !== row._id);
      updateWishlist({ wishlist: this.wishlist })
        .then(response => {
          this.wishlist = response.wishlist;
        })
    }}
    
}
</script>

<style scoped>
.page-title {
  font-size: 48px;
  font-weight: 700;
  margin: 10px 0 24px;
}
.wishlist-row {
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