<script setup>
import { Doughnut } from 'vue-chartjs'
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

const props = defineProps({
  counts: {
    type: Object,
    required: true
  }
})

const chartData = computed(() => ({
  labels: ['Actives', 'Maintenance', 'En panne'],
  datasets: [
    {
      data: [
        props.counts.active || 0,
        props.counts.maintenance || 0,
        props.counts.breakdown || 0
      ],
      backgroundColor: ['#22c55e', '#f59e0b', '#ef4444'],
      borderColor: '#0f172a',
      borderWidth: 2
    }
  ]
}))

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: { color: '#cbd5f5' }
    }
  }
}
</script>

<template>
  <div class="h-64">
    <Doughnut :data="chartData" :options="options" />
  </div>
</template>
