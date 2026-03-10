<template>
  <div class="profile-page">
    <div class="top-bar">
      <h1>Profile</h1>
    </div>

    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="Edit profile" name="edit">
        <el-form :model="profileForm" label-width="110px">
          <el-form-item label="First name">
            <el-input v-model="profileForm.firstName" />
          </el-form-item>
          <el-form-item label="Last name">
            <el-input v-model="profileForm.lastName" />
          </el-form-item>
          <el-form-item label="Email">
            <el-input v-model="profileForm.email" />
          </el-form-item>
          <el-form-item label="Password">
            <el-input
              v-model="profileForm.password"
              show-password
              placeholder="Enter current password to confirm"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="updateProfile"
              >Update profile</el-button
            >
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane label="Change password" name="pwd">
        <el-form :model="pwdForm" label-width="150px">
          <el-form-item label="Current password">
            <el-input v-model="pwdForm.oldPwd" show-password />
          </el-form-item>
          <el-form-item label="New password">
            <el-input v-model="pwdForm.newPwd" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="changePassword"
              >Confirm</el-button
            >
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane label="Manage listings" name="listing">
        <el-button type="primary" icon="el-icon-plus" @click="openAddDialog"
          >Add new listing</el-button
        >
        <el-table :data="myListings" style="margin-top: 16px">
          <el-table-column label="Title" prop="title" />
          <el-table-column label="Price" prop="price" width="90" />
          <el-table-column label="Status" width="100">
            <template slot-scope="{ row }">
              <el-switch v-model="row.enabled" @change="toggleListing(row)" />
            </template>
          </el-table-column>
          <el-table-column label="Actions" width="120">
            <template slot-scope="{ row }">
              <el-button size="mini" type="danger" @click="deleteListing(row)"
                >Remove</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="View comments" name="comment">
        <el-radio-group v-model="defaultCommentOption" size="small">
          <el-radio-button
            v-for="opt in commentOptions"
            :key="opt.value"
            :label="opt.value"
          >
            {{ opt.label }}
          </el-radio-button>
        </el-radio-group>
        <el-table :data="filteredComments">
          <el-table-column label="Listing" prop="phoneTitle" />
          <el-table-column label="Reviewer" prop="reviewerName" width="140" />
          <el-table-column label="Rating" prop="rating" width="90">
            <template slot-scope="{ row }">
              <el-rate :value="row.rating" disabled show-score />
            </template>
          </el-table-column>
          <el-table-column label="Comment">
            <template slot-scope="{ row }">
              <span :style="{ color: row.hidden ? '#999' : '#000' }">
                {{ row.comment }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="Hidden" width="110">
            <template slot-scope="{ row }">
              <el-button size="mini" @click="toggleVisibility(row)">
                {{ row.hidden ? "Unhide" : "Hide" }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <el-dialog :visible.sync="addDialogVisible" title="New Listing">
      <el-form :model="newListing" label-width="110px">
        <el-form-item label="Title"
          ><el-input v-model="newListing.title"
        /></el-form-item>
        <el-form-item label="Brand"
          ><el-input v-model="newListing.brand"
        /></el-form-item>
        <el-form-item label="Price"
          ><el-input-number v-model="newListing.price" :min="0"
        /></el-form-item>
        <el-form-item label="Stock"
          ><el-input-number v-model="newListing.stock" :min="0"
        /></el-form-item>
        <el-form-item label="Image">
          <el-upload
            class="upload-demo"
            drag
            :action="''"
            :http-request="customUploadRequest"
            :show-file-list="false"
          >
            <i class="el-icon-upload"></i>
            <div class="el-upload__text">Drop file here or click to upload</div>
          </el-upload>
          <div v-if="imagePreviewUrl" style="margin-top: 10px">
            <img
              :src="imagePreviewUrl"
              style="max-width: 100%; max-height: 200px"
            />
          </div>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="addDialogVisible = false">Cancel</el-button>
        <el-button type="primary" @click="saveListing">Create</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import axios from "@/utils/request";

import {
  getUserProfile,
  updateUserProfile,
  changeUserPassword,
  toggleReview
} from "@/api/user";
import {
  getAllReviews,
  searchReviews,
} from '@/api/admin'

import { createListing } from "@/api/phone";

import { uploadPhoto } from "@/api/photo";

export default {
  name: "ProfilePage",
  data() {
    return {
      activeTab: "edit",
      imagePreviewUrl: "",
      profileForm: {
        firstName: "",
        lastName: "",
        email: "",
        password: "",
      },
      pwdForm: {
        oldPwd: "",
        newPwd: "",
      },
      myListings: [],
      comments: [],
      addDialogVisible: false,
      newListing: { title: "", brand: "", price: 0, stock: 0, image: "" },

      defaultCommentOption: "all",
      commentOptions:[
        { label: "All Comments", value: "all" },
        { label: "Comments on My Listings", value: "listings" },
        { label: "Comments I Wrote", value: "comments" },
      ]
    };
  },
  created() {
    this.fetchUserProfile();
    this.fetchUserListings();
    this.fetchComments();
  },
  computed: {
    filteredComments(){
      let commentsArray = [];

      if (Array.isArray(this.comments)) {
        commentsArray = this.comments;
      } else if (Array.isArray(this.comments?.comments)) {
        commentsArray = this.comments.comments;
      }

      const userId = localStorage.getItem("userId");
      if (this.defaultCommentOption === "listings") {
        return commentsArray.filter(comment => comment.sellerId === userId);
      } else if (this.defaultCommentOption === "comments") {
        return commentsArray.filter(comment => comment.reviewerId === userId);
      }
      return commentsArray;
    }
  },
  methods: {
    async fetchUserProfile() {
      try {
        const res = await getUserProfile();
        this.profileForm.firstName = res.firstName;
        this.profileForm.lastName = res.lastName;
        this.profileForm.email = res.email;
      } catch (err) {
        this.$message.error("Failed to load profile");
      }
    },
    async updateProfile() {
      if (!this.profileForm.password) {
        return this.$message.warning("Please enter your password to confirm.");
      }
      try {
        await updateUserProfile(this.profileForm);
        this.$message.success("Profile updated!");
        this.profileForm.password = "";
      } catch (err) {
        this.$message.error("Update failed");
      }
    },
    async changePassword() {
      if (!this.pwdForm.oldPwd || !this.pwdForm.newPwd) {
        return this.$message.warning("Please fill both fields.");
      }
      try {
        await changeUserPassword({
          currentPassword: this.pwdForm.oldPwd,
          newPassword: this.pwdForm.newPwd,
        });
        this.$message.success("Password changed!");
        this.pwdForm.oldPwd = this.pwdForm.newPwd = "";
      } catch (err) {
        this.$message.error("Password change failed");
      }
    },
    async fetchUserListings() {
      try {
        const userId = localStorage.getItem("userId");
        const listings = await axios.get(`/users/listings/${userId}`);
        this.myListings = listings.map((item) => ({
          ...item,
          enabled: !item.disabled,
        }));
      } catch (err) {
        this.$message.error("Failed to load listings");
      }
    },
    async toggleListing(listing) {
      try {
        await axios.patch(`/users/listings/${listing._id}/toggle`);
        this.$message.success(
          `Listing ${listing.enabled ? "enabled" : "disabled"}.`
        );
      } catch (err) {
        this.$message.error("Failed to toggle listing");
      }
    },
    async deleteListing(listing) {
      try {
        await axios.delete(`/users/listings/${listing._id}`);
        this.$message.success("Listing deleted");
        this.fetchUserListings();
      } catch (err) {
        this.$message.error("Failed to delete listing");
      }
    },
    openAddDialog() {
      this.addDialogVisible = true;
      Object.assign(this.newListing, {
        title: "",
        brand: "",
        price: 0,
        stock: 0,
      });
      this.imagePreviewUrl = "";
    },
    async saveListing() {
      try {
        const userId = localStorage.getItem("userId");
        if (!userId) {
          this.$message.error("User ID not found.");
          return;
        }

        const payload = {
          ...this.newListing,
          seller: userId,
        };

        const response = await createListing(payload);

        this.myListings.push(response.phone);
        this.addDialogVisible = false;
        this.$message.success("Listing created.");
      } catch (err) {
        this.$message.error("Failed to create listing");
      }
    },
    async customUploadRequest({ file, onSuccess, onError }) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        const result = await uploadPhoto(file); // result = { fileId: '...' }
        const fileId = result.fileId;

        this.newListing.image = fileId;

        this.imagePreviewUrl = `/photo/${fileId}`;

        this.$message.success("Image uploaded.");
        onSuccess(result);
      } catch (err) {
        this.$message.error("Image upload failed: " + err.message);
        onError(err);
      }
    },
    async fetchComments() {
      try {
        const userId = localStorage.getItem("userId");
        const res = await axios.get(`/users/reviews/${userId}`);
        this.comments = res;
      } catch {
        this.$message.error("Failed to load comments");
      }
    },
     async toggleVisibility(row) {
      try {
        console.log(row)
        const result = await toggleReview(row.reviewId);
        row.hidden = result.hidden;
        this.$message.success(
          `Comment is now ${row.hidden ? 'hidden' : 'visible'}`
        )
      } catch (err) {
        console.error('toggleVisibility error', err)
        this.$message.error('Failed to toggle visibility')
        row.hidden = !row.hidden
      }
    },
  },
};
</script>

<style scoped>
.profile-page {
  padding: 24px;
}
.top-bar {
  display: flex;
  justify-content: flex-begin;
  margin-bottom: 8px;
}
</style>
