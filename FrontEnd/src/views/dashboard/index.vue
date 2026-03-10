<template>
  <div class="dashboard-container">
    <el-row>
      <el-col offset="1">
        <h1>Sold out soon</h1>
      </el-col>
    </el-row>
    <el-row gutter="20" style="display: flex; justify-content: center;">
      <el-col v-for="(p, idx) in sold_out_list.slice(0, 5)" :key="p._id">
        <router-link :to="`/item/${p._id}`" class="card-link">
          <el-card class="product-card" shadow="hover">
            <template #header>
              <div class="card-header"><b>Top {{ idx + 1 }}</b></div>
            </template>

            <div class="img-wrap">
              <img :src="`${baseApi}/photo/${p.image}`" :alt="p.title">
            </div>

            <p class="brand">{{ p.brand.toUpperCase() }} <span class="hot-badge" style="float: right;">Sold out
                soon</span>
            <p class="title">{{ p.title }} </p>
            </p>

            <div class="price-box">${{ p.price.toFixed(2) }}</div>
            <div class="rating">
              <el-rate :value="+p.rating.toFixed(2)" disabled show-score text-color="#ff9900" score-template="{value}"
                size="small" />
            </div>



          </el-card>
        </router-link>
      </el-col>
    </el-row>
    <el-row>
      <el-col offset="1">
        <h1>Best sellers</h1>
      </el-col>
    </el-row>
    <el-row gutter="20" style="display: flex; justify-content: center;">
      <el-col v-for="(p, idx) in best_seller_list.slice(0, 5)" :key="p._id">
        <router-link :to="`/item/${p._id}`" class="card-link">
          <el-card class="product-card" shadow="hover">
            <template #header>
              <div class="card-header"><b>Top {{ idx + 1 }}</b></div>
            </template>

            <div class="img-wrap">
              <img :src="`${baseApi}/photo/${p.image}`" :alt="p.title">
            </div>

            <p class="brand">{{ p.brand.toUpperCase() }} <span class="hot-badge" style="float: right;">Best Seller</span>
            <p class="title">{{ p.title }} </p>
            </p>

            <div class="price-box">${{ p.price.toFixed(2) }}</div>
            <div class="rating">
              <el-rate :value="p.rating.toFixed(2)" disabled show-score text-color="#ff9900" score-template="{value}"
                size="small" />
            </div>



          </el-card>
        </router-link>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { get_list } from '@/api/user'
import { search } from '@/api/common'

export default {
  name: 'Dashboard',
  data() {
    return {
      sold_out_list: [],
      best_seller_list: [],
      sold_out_param:{
        "partition": 1,
        "keyword": null,
        "brand": null,
        "lowest_price": 0,
        "highest_price": 100000000,
        "sort": "lowest_stock",
        "_id": null,
        "exp0": true,
        "expDisabled" : false
        },
      best_seller_param:{
        "partition": 1,
        "keyword": null,
        "brand": null,
        "lowest_price": 0,
        "highest_price": 100000000,
        "sort": "best_seller",
        "_id": null,
        "exp0": true,
        "expDisabled" : false
        },
    }
  },
  computed: {
    ...mapGetters([
      'name'
    ]),
    baseApi() {
      return process.env.VUE_APP_BASE_API;
    }
  },
  created() {
    this.fetchData()
  },
   methods: {
    fetchData() {
      search(this.sold_out_param).then(response => {
        this.sold_out_list = response.phone_list
      })
      search(this.best_seller_param).then(response => {
        this.best_seller_list = response.phone_list
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.dashboard {
  &-container {
    margin: 30px;
  }

  &-text {
    font-size: 30px;
    line-height: 46px;
  }
}

.product-card {
  width: 90%;
  margin-top: 10px;
  // height: 460px;          
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.img-wrap {
  width: 100%;
  height: 180px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.img-wrap img {
  max-height: 100%;
  max-width: 100%;
  object-fit: contain;
}

.brand {
  font-weight: 700;
  margin: 12px 0 4px;
}

.title {
  font-size: 14px;
  line-height: 18px;
  min-height: 54px;      
  margin-bottom: 8px;

  display: -webkit-box;         
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;        
  overflow: hidden;            
}

.rating {
  margin-top: 10px;
}

.price-box {
  background: #ffeb3b;
  border: 4px solid #000;
  display: inline-block;
  padding: 4px 12px;
  font-weight: 700;
  font-size: 16px;
}

.card-header {
  height: 12px;
}

.hot-badge {
  background: #d90000;
  color: #fff;
  font-size: 10px;
  padding: 2px 6px;
  font-weight: 700;
  margin-right: 4px;
}
</style>
