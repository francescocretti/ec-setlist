// Project additions to the foundation's dependency rules.
export default {
  ports: {
    // STRUCT-PORT-001: the database stays behind SongRepository.
    packages: ['expo-sqlite'],
  },
  forbidden: [
    {
      // The foundation rule, minus `node`: the `/// <reference types="node" />`
      // of the node:sqlite test database names a type package, not a module
      // (depcruise reports it as unresolvable); the typecheck covers it.
      name: 'not-to-unresolvable',
      comment: 'An import must resolve. Workspace packages and the node type reference '
        + 'are checked by the typecheck.',
      severity: 'error',
      from: {},
      to: {
        couldNotResolve: true,
        pathNot: ['^@setlist/', '^node$'],
      },
    },
  ],
}
