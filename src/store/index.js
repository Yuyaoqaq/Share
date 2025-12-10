import Vue from 'vue'
import Vuex from 'vuex'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    token: '',
    name: '',
    avatorurl: '',
    ip: '',
    sign:'',
    refreshChildren: false,
  },
  getters: {
  },
  mutations: {
    clear(state) {
      state.token = ''
      state.name = ''
      state.avatorurl = ''
      state.ip = ''
      state.sign = ''
    },
    setUser(state, user) {
      state.token = user.token
      state.name = user.name
      state.avatorurl = user.avatorurl
      state.ip = user.ip
      state.sign = user.sign
    },
     RESET_STATE_FROM_STORAGE(state, payload) {
      Object.assign(state, payload)
    },
    SET_REFRESH_CHILDREN(state, val) {
    state.refreshChildren = val;
  }
  },
  actions: {
    clear(context) {
      context.commit('clear')
    },
    setUser(context, user) {
      context.commit('setUser', user)
    }
  },
  modules: {
  }
})
