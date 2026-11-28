// The search code and the searchable text are large, so they are downloaded only
// when somebody starts to search. Calling this twice downloads them once.
export const loadSearch = () => import('./search.js').then((module) => module.default)
