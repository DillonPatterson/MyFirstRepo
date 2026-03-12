(function(global){
  function bootstrap(target){
    const store = global.createAppStore({
      initialState: global.AppStateModel.initialState,
      reducer: global.AppStateModel.reducer,
    });
    global.installStateBindings(target, store, global.AppStateModel.keys);
    target.appStore = store;
    target.dispatch = store.dispatch;
    return store;
  }

  global.AppState = {
    bootstrap,
    actions: global.AppActions,
    selectors: global.AppSelectors,
  };
})(window);
