(function(global){
  function defaultReducer(state, action){
    if(!action || typeof action !== 'object') return state;
    return {
      ...state,
      ...(action.payload || {}),
    };
  }

  function createAppStore(options){
    const initialState = options?.initialState || {};
    const reducer = options?.reducer || defaultReducer;
    let state = { ...initialState };
    const listeners = new Set();

    function getState(){
      return state;
    }

    function notify(action){
      listeners.forEach(listener => {
        try{
          listener(state, action);
        }catch(err){
          console.error('[AppStore] subscriber error on action', action?.type, err);
        }
      });
    }

    function dispatch(action){
      if(!action || typeof action !== 'object') return state;
      state = reducer(state, action);
      notify(action);
      return state;
    }

    return {
      getState,
      dispatch,
      subscribe(listener){
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    };
  }

  function installStateBindings(target, store, keys){
    keys.forEach(key => {
      Object.defineProperty(target, key, {
        configurable: true,
        get(){ return store.getState()[key]; },
        set(value){
          store.dispatch({
            type: '@@store/SET_FIELD',
            payload: { key, value },
          });
        },
      });
    });
  }

  function installAppState(target, initialState, keys){
    const store = createAppStore({ initialState });
    installStateBindings(target, store, keys);
    target.appStore = store;
    target.dispatch = store.dispatch;
    return store;
  }

  global.createAppStore = createAppStore;
  global.installStateBindings = installStateBindings;
  global.installAppState = installAppState;
})(window);
