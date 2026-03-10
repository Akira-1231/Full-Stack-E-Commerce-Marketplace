<template>
  <div class="search-page">
    <el-card shadow="never" class="filter-bar" style="display: flex;justify-content:center">
      <el-form inline :model="param" @submit.prevent="fetchPhones" style="display: flex;justify-content:center;align-content: center;gap: 20px;">
        <el-form-item label="Brand">
          <el-select v-model="param.brand" placeholder="Brand" clearable style="width: 120px">
            <el-option v-for="b in brands" :key="b" :label="b" :value="b" />
          </el-select>
        </el-form-item>

        <el-form-item label="Price Range">
          <el-slider
            v-model="priceRange"
            range :min="0" :max="MAX_PRICE"
            @input="onSliderChange"
            style="width: 240px"
          />
        </el-form-item>

        <el-form-item>
          <el-input-number v-model="param.lowest_price" :min="0" :max="MAX_PRICE" :step="5" style="width: 220px; margin: 0 6px" />
          —
          <el-input-number v-model="param.highest_price" :min="0" :max="MAX_PRICE" :step="5" style="width: 220px; margin-left: 6px" />
        </el-form-item>

        <el-form-item label="Sort by">
          <el-select v-model="param.sort" placeholder="Relevancy" style="width: 160px">
            <el-option label="Relevancy" value="" />
            <el-option label="Price ↑" value="asc_price" />
            <el-option label="Price ↓" value="desc_price" />
            <el-option label="Release Date ↑" value="asc_release_date" />
            <el-option label="Release Date ↓" value="desc_release_date" />
            <el-option label="Best Seller" value="best_seller" />
            <el-option label="Lowest Stock" value="lowest_stock" />
          </el-select>
        </el-form-item>
      </el-form>
    </el-card>
    <h2 v-if="this.phones.length==0" style="justify-self: center;">No Item</h2>
    <el-row :gutter="20" style="margin-top: 0px;" >
      <el-col :span="6" v-for="p in phones" :key="p._id">
        <router-link :to="`/item/${p._id}`" class="card-link">
          <el-card class="product-card" shadow="hover">
            <div class="img-wrap">
              <img :src="`${baseApi}/photo/${p.image}`" :alt="p.title">
            </div>

            <p class="brand">{{ p.brand.toUpperCase() }}
            <p class="title">{{ p.title }} </p>
            </p>

            <div class="price-box">${{ p.price.toFixed(2) }}</div>
            <div class="rating">
              <el-rate :value="+p.rating.toFixed(2)" disabled show-score text-color="#ff9900" score-template="{value} Points"
                size="small" />
            </div>



          </el-card>
        </router-link>
      </el-col>
    </el-row>

    <el-pagination
      :current-page="page"
      :page-size="pageSize"
      :total="total*pageSize"
      layout="prev, pager, next"
      background
      class="pagination"
      @current-change="onPageChange"
    />
  </div>
</template>

<script>
import { search } from '@/api/common'

export default {
  name: 'SearchPage',
  data() {
    return {
      MAX_PRICE: 10000,
      page: 1,
      pageSize: 8,
      total: 2,
      phones: [],
      brands: [],
      priceInitialized: false,
      param:{
        partition: 1,
        keyword: null,
        brand: null,
        lowest_price: 0,
        highest_price: 10000000,
        sort: null,
        _id: null,
        exp0: true,
        expDisabled : false
      },
      priceRange: [0, 1000]
    }
  },
  watch: {
    priceRange(newVal) {
      this.param.lowest_price = newVal[0]
      this.param.highest_price = newVal[1]
    }
  },
  created() {
    const keyword = this.$route.query.keyword || null
    if (keyword) this.param.keyword = keyword
    this.fetchPhones()
  },
  watch: {
    param: {
    handler() {
      this.fetchPhones()
    },
    deep: true
  },
  priceRange(newVal) {
    this.param.lowest_price = newVal[0]
    this.param.highest_price = newVal[1]
  },
  '$route.query.keyword'(newKeyword) {
    this.param.keyword = newKeyword || null
    this.fetchPhones()
  }
  },
  methods: {
    fetchPhones() {
      this.param.partition = this.page;
      // console.log(this.param)
      search(this.param).then(response => {
        const phoneList = response.phone_list || []
        this.phones = phoneList
        // this.total = phoneList.length
        // this.brands = [...new Set(phoneList.map(p => p.brand))]
        this.total = response.total_pages
        console.log(this.total)
        this.brands = response.brand_list
        if (!this.priceInitialized) {
          this.priceRange = [response.min_price, response.max_price]
          this.param.lowest_price = response.min_price
          this.param.highest_price = response.max_price
          this.priceInitialized = true
        }
      })
    },
    onPageChange(p) {
      this.page = p
      this.fetchPhones()
    },
    onSliderChange([min, max]) {
      this.param.lowest_price = min
      this.param.highest_price = max
    }
  },
  computed: {
    baseApi() {
      return process.env.VUE_APP_BASE_API;
    }
  }
}
</script>

<style scoped>
.search-page {
  padding: 24px;
}

.filter-bar {
  margin-top: 30px;
  margin-bottom: 10px;
  display: flex;
  justify-content: center;
}


.action-block {
  margin-top: auto;
}

.price {
  background: #ffeb3b;
  font-weight: 700;
  padding: 4px 8px;
  font-size: 20px;
  border: 2px solid black;
}

.pagination {
  margin-top: 32px;
  text-align: center;
}
.product-card {
  width: 100%;
  margin-top: 30px;
  /* height: 460px;           */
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
</style>
