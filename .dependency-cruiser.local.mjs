// Project additions to the foundation's dependency rules.
export default {
  ports: {
    // STRUCT-PORT-001: the database stays behind SongRepository.
    packages: ['expo-sqlite'],
  },
}
