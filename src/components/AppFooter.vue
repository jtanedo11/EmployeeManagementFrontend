<template>
  <v-footer color="primary" class="py-4">
    <v-container>
      <v-row align="center">

        <!-- Brand -->
        <v-col cols="12" sm="6" class="text-center text-sm-start">
          <div class="logo-text">Tañedo Employee</div>
          <p class="copyright mt-1">© {{ year }} Tañedo Employee Management. Capstone 2.</p>
        </v-col>
      </v-row>
    </v-container>
  </v-footer>
</template>

<script setup>
  const year = new Date().getFullYear()
</script>

<style scoped>
  .logo-text {
    font-family: 'Syne', sans-serif;
    font-weight: 800;
    font-size: 1.2rem;
    color: white;
  }
  .copyright {
    color: rgba(255,255,255,0.5);
    font-size: 0.8rem;
    margin: 0;
  }
</style>