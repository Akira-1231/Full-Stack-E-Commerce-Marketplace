import { login, logout,register, getInfo } from '@/api/user'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { resetRouter } from '@/router'
import { loginAdmin} from '@/api/admin'

const getDefaultState = () => {
  return {
    token: getToken(),
    name: "",
    avatar: "",
  };
};

const state = getDefaultState();

const mutations = {
  RESET_STATE: (state) => {
    Object.assign(state, getDefaultState());
  },
  SET_TOKEN: (state, token) => {
    state.token = token;
  },
  SET_NAME: (state, name) => {
    state.name = name;
  },
  SET_AVATAR: (state, avatar) => {
    state.avatar = avatar;
  },
};

const actions = {
  // user login
  login({ commit }, userInfo) {
    const { email, password } = userInfo; 
    return new Promise((resolve, reject) => {
      login({ email: email.trim(), password: password })
        .then((response) => {
          const token = response.token; 
          commit("SET_TOKEN", token);
          setToken(token);
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  adminlogin({ commit }, userInfo) {
    const { email, password } = userInfo;
    return new Promise((resolve, reject) => {
      loginAdmin({ email: email.trim(), password: password })
        .then((response) => {
          const token = response.token;
          commit("SET_TOKEN", token);
          setToken(token);
          resolve(response);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },
  // get user info
  getInfo({ commit }) {
    return new Promise((resolve, reject) => {
      getInfo()
        .then((response) => {
          if (!response || !response.firstName) {
            return reject("Verification failed, please login again.");
          }

          const { firstName, lastName, email } = response;
          const name = `${firstName} ${lastName}`;
          const avatar = `https://i.pravatar.cc/150?u=${email}`;

          commit("SET_NAME", name);
          commit("SET_AVATAR", avatar);
          resolve(response);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  // user register
  register({ commit }, userInfo) {
    const { email, password, firstName, lastName } = userInfo
    return new Promise((resolve, reject) => {
      register({ 
        email: email.trim(), 
        password: password,
        firstName,
        lastName
      }).then(response => {
        resolve({
          status: response.status,
          message: response.message
        })
      }).catch(error => {
        const errorMessage = error.response?.data?.message || error.message || 'Registration failed. Please try again later.'
        reject({
          status: error.response?.status || 500,
          message: errorMessage
        })
      })
    })
  },

  // user logout
  logout({ commit }) {
    return new Promise((resolve, reject) => {
      logout()
        .then(() => {
          removeToken();
          resetRouter();
          commit("RESET_STATE");
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  // remove token
  resetToken({ commit }) {
    return new Promise((resolve) => {
      removeToken();
      commit("RESET_STATE");
      resolve();
    });
  },
};


export default {
  namespaced: true,
  state,
  mutations,
  actions,
};
