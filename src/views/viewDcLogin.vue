<script setup>
import { watch } from 'vue'
import { useCookies } from '@vueuse/integrations/useCookies'
import { useFetch } from '@vueuse/core'

const cookies = useCookies(['locale'])
const pdtoken = cookies.get('pdtok')

if (pdtoken) {
  // The URL to fetch data from
  const url = 'http://localhost:8008/api/profile'

  // Create a custom fetch with the Bearer token header
  const { data, error, isFetching } = useFetch(url, {
    headers: {
      Authorization: `Bearer ${pdtoken}`,
    },
  }).json()

  // Watch data and log to console when it changes
  watch(data, (new_data) => {
    if (new_data) {
      console.log('Data:', new_data)
    }
  })

  // Watch error and log if occurs
  watch(error, (err) => {
    if (err) {
      console.error('Error:', err)
    }
  })
}
</script>

<template>
  <h1>dclogin</h1>
</template>
