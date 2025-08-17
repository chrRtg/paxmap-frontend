import { defineStore } from 'pinia'
import { useStorage } from '@vueuse/core'

const STORE_NAME = 'counter_store'

export const useCounterStore = defineStore('counter', {
  state: () => ({
    options: useStorage(STORE_NAME, {
      a: 0,
      b: 0,
      c: 0,
    },
      localStorage,
      {
        mergeDefaults: true,
      },
    ),
  }),
  actions: {
    increment(option) {
      this.options[option]++;
    },
    reset() {
      this.options = { a: 0, b: 0, c: 0 };
    },
  },
  getters: {
    totalClicks() {
      return Object.values(this.options).reduce((total, current) => {
        return total + current;
      }, 0);
    },
  }
});
