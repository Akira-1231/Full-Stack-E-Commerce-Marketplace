<template>
  <div class="dashboard-container">
    <el-row>
      <el-col offset="1">
        <h1 style="margin-top: 30px; margin-bottom: 0px;">Product Detail</h1>
      </el-col>
    </el-row>

    <el-row justify="center" style="margin-top: 20px; ">
      <el-col :span="24">
        <el-card class="box-card"  style="padding: 30px; width: 90%; justify-self: center;">
          <el-row>
            <el-col span="12">
              <div style="display: flex; justify-content: center; margin-bottom: 20px;">
                <img :src="`${baseApi}/photo/${product.image}`" alt="product image" style="width: 300px;" />
              </div>
            </el-col>
            <el-col span="12">
              <h1>{{ product.title }}</h1>
              <div style="margin-bottom: 20px;">
                <p><b>Brand:</b> {{ product.brand }}</p>
                <p style="display: flex; align-items: center;">
                  <b style="margin-right: 10px;">Price:</b>
                  <span class="price-box">
                    ${{ typeof product.price === 'number' ? product.price.toFixed(2) : '0.00' }}
                  </span>
                </p>
                <!-- <p style="display: flex;"><b>Price:</b> <div class="price-box">${{ product.price.toFixed(2) }}</div></p> -->
                <p><el-rate :value="typeof product.rating === 'number' ? +product.rating.toFixed(2) : 0" disabled show-score text-color="#ff9900"
                    score-template="{value} Points"></el-rate></p>
                <p><b>Stock:</b> {{ product.stock }}</p>
                <p><b>Seller:</b> {{ product.seller_full_name }}</p>
              </div>


              <div style="margin: 20px 0;">
                <el-input-number v-model="quantity" :min="1" :max="product.stock" label="Quantity"
                  style="margin-right: 15px;" />
                <el-badge v-if="cartQty > 0" :value="cartQty" :max="10" class="item" style="margin-left: 50px;">
                  <el-button type="primary" icon="el-icon-shopping-cart" @click="addToCart">
                    Add to Cart
                  </el-button>
                </el-badge>
                <template v-else>
                  <el-button type="primary" icon="el-icon-shopping-cart" @click="addToCart" style="margin-left: 50px;">
                    Add to Cart
                  </el-button>
                </template>

                <el-button
                  :type="isInWishlist ? 'danger' : ''"
                  :icon="isInWishlist ? 'el-icon-star-on' : 'el-icon-star-off'"
                  @click="toggleWishlist"
                  style="margin-left: 50px;"
                  plain
                >
                  {{ isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist' }}
                </el-button>
              </div>
            </el-col>
          </el-row>
          <h4>Customer Reviews
            <!-- <el-button type="plain" icon="el-icon-shopping-cart" @click="addToCart" style="float:right;">
              Review
            </el-button> -->
          </h4>

          <el-divider />
          <div v-for="(review, index) in visibleReviews" :key="index" style="margin-bottom: 20px;">
            <p><b>Reviewer:</b> {{ review.reviewer_full_name }}</p>
            <el-rate :value="+review.rating" disabled show-score text-color="#ff9900" />
            <p :style="{ color: review.hidden ? '#999' : '#000' }">
              {{ getReviewDisplayText(review) }}
              <el-button v-if="review.comment.length > 200" @click="toggleFullComment(index)" type="text" size="small">
                {{ review.showFull ? 'Hide' : 'Show more' }}
              </el-button>
            </p>


            <!-- <el-button
    v-if="currentUser === review.reviewerId || currentUser === product.seller"
    type="text"
    size="small"
    @click="toggleHidden(index)"
  >
    {{ review.hidden ? 'Unhide' : 'Hide' }}
  </el-button> -->

            <el-divider />
          </div>


          <el-button v-if="product.reviews.length > visibleCount" @click="showMoreReviews" type="primary" plain>
            Show More Reviews
          </el-button>

          <h4>Leave a Review</h4>
          <el-input type="textarea" v-model="newComment" placeholder="Write your comment here..." :rows="3" />
          <el-rate v-model="newRating" style="margin: 10px 0;" />
          <el-button type="success" @click="submitReview">Submit</el-button>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { search } from '@/api/common'
import { getCart, updateCart } from '@/api/cart';
import { getWishlist, updateWishlist } from '@/api/wishlist';
import { submitReview } from '@/api/user';
import { Message } from 'element-ui';
import { getToken } from '@/utils/auth'

export default {
  name: 'ItemDetail',
  data() {
    return {
      product: {
        price: 0,
        title: '',
        brand: '',
        stock: 0,
        reviews: []
      },
      quantity: 1,
      cart: [],
      wishlist: [],
      currentUser: 'Example',
      visibleCount: 3,
      newComment: '',
      newRating: 0,
    }
  },
  computed: {
    visibleReviews() {
      return this.product.reviews
        // Exclude hidden reviews
        .filter(r => !r.hidden)
        .map(r => ({
          ...r,
          showFull: r.showFull || false
        }))
        .slice(0, this.visibleCount)
    },
    cartQty() {
      const item = this.cart.find(i => i._id === this.product._id);
      return item ? item.qty : 0;
    },
    isInWishlist() {
      return this.wishlist.some(item => item._id === this.product._id);
    },
    baseApi() {
      return process.env.VUE_APP_BASE_API;
    }
  },
  created() {
    this.fetchData()
  },
  methods: {
    fetchData() {
      search({ "_id": this.$route.params.id }).then(response => {
        this.product = response.phone_list[0]
        console.log(this.product)
      })
      getCart().then(response => {
      this.cart = response.cart || [];
    })
    getWishlist().then(response => {
        this.wishlist = response.wishlist
      })
    },
    addToCart() {
      // if (getToken()) {
      //   this.$router.push(`/login?redirect=${this.$route.fullPath}`);
      //   return;
      // }
      if (localStorage.getItem('token')=='undefined') {
        this.$router.push(`/login?redirect=${this.$route.fullPath}`);
      } else {
      getCart()
        .then(response => {
          const currentCart = response.cart || [];
          const productId = this.product._id;
          const index = currentCart.findIndex(item => item._id === productId);
          let newCart;
          if (index > -1) {
            newCart = currentCart.map(item =>
              item._id === productId
                ? { ...item, qty: item.qty + this.quantity }
                : item
            );
          } else {
            newCart = [
              ...currentCart,
              { _id: productId, qty: this.quantity }
            ];
          }
          return updateCart({ cart: newCart });
        })
        .then(response => {
          this.cart = response.cart;
          Message.success(`Added ${this.quantity} to cart!`);
        })
    }},
    toggleWishlist() {
      if (localStorage.getItem('token')=='undefined') {
        this.$router.push(`/login?redirect=${this.$route.fullPath}`);
      } else {
      const productId = this.product._id;
      getWishlist()
        .then(response => {
          const currentWishlist = response.wishlist || [];
          let newWishlist;
          if (this.isInWishlist) {
            newWishlist = currentWishlist.filter(item => item._id !== productId);
            this.$message.success('Removed from wishlist!');
          } else {
            newWishlist = [...currentWishlist, { _id: productId }];
            this.$message.success('Added to wishlist!');
          }
          return updateWishlist({ wishlist: newWishlist });
        })
        .then(response => {
          this.wishlist = response.wishlist;
        });
    }},
    showMoreReviews() {
      this.visibleCount += 3
    },
    toggleFullComment(index) {
      this.product.reviews[index].showFull = !this.product.reviews[index].showFull
    },
    getReviewDisplayText(review) {
      if (review.showFull || review.comment.length <= 200) {
        return review.comment
      }
      return review.comment.slice(0, 200) + '...'
    },
    toggleHidden(index) {
      const review = this.product.reviews[index]
      review.hidden = !review.hidden
    },
    submitReview() {
      if (localStorage.getItem('token')=='undefined') {
        this.$router.push(`/login?redirect=${this.$route.fullPath}`);
      } else {
        if (!this.newComment || this.newRating === 0) {
          this.$message.warning('Please enter a comment and rating.')
          return
        }

        const reviewData = {
          phoneId: this.product._id,
          reviewerId: localStorage.getItem("userId"),
          // reviewerName: `${localStorage.getItem("userFirstName") || ""} ${localStorage.getItem("userLastName") || ""}`.trim(),
          rating: this.newRating,
          comment: this.newComment
        }

        submitReview(reviewData)
          .then((response) => {
            this.$message.success('Review submitted!')
            this.newComment = ''
            this.newRating = 0
            return this.fetchData()
          })
          .catch((error) => {
            console.error('Error submitting review:', error);
            this.$message.error('Failed to submit review.')
          })
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.dashboard {
  &-container {
    margin: 10px;
  }
}

.card-header {
  height: 20px;
}

.price-box {
  background: #ffeb3b;
  border: 4px solid #000;
  display: inline-block;
  padding: 4px 12px;
  font-weight: 700;
  font-size: 16px;
}
</style>