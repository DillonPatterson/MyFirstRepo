(function(global){
  const Dom = global.DomUtils;
  const EngineProtocol = global.AppProtocols.Engine;

  class ManagedEngineContext {
    constructor(manager, name, options){
      this.manager = manager;
      this.name = name;
      this.options = options || {};
      this.worker = null;
      this.ready = false;
      this.currentRequest = null;
      this.requestCounter = 0;
      this.readyPromise = null;
      this.resolveReady = null;
    }

    async boot(){
      if(this.readyPromise) return this.readyPromise;

      this.readyPromise = new Promise(async (resolve, reject) => {
        this.resolveReady = resolve;
        try{
          const workerUrl = await this.manager.getWorkerScriptUrl();
          this.worker = new Worker(workerUrl);
          this.worker.onmessage = event => this.handleLine(event.data);
          this.worker.onerror = error => reject(error);
          this.worker.postMessage('uci');
          this.setStatus(this.options.loadingText || 'Engine: Loading...');
        }catch(error){
          reject(error);
        }
      });

      return this.readyPromise;
    }

    setStatus(text){
      if(!this.options.statusElementId) return;
      Dom.setText(this.options.statusElementId, text);
    }

    handleLine(line){
      if(line === 'uciok'){
        this.ready = true;
        if(this.options.defaultMultiPv){
          this.worker.postMessage('setoption name MultiPV value ' + this.options.defaultMultiPv);
        }
        this.setStatus(this.options.readyText || 'Engine: Ready');
        if(this.resolveReady){
          this.resolveReady(this);
          this.resolveReady = null;
        }
        return;
      }

      if(!this.currentRequest) return;

      const info = EngineProtocol.parseInfo(line, this.currentRequest.turn);
      if(info && this.currentRequest.onInfo){
        this.currentRequest.onInfo(info);
      }

      const bestMove = EngineProtocol.parseBestMove(line);
      if(bestMove){
        this.setStatus(this.options.readyText || 'Engine: Ready');
        if(this.currentRequest.onBestMove){
          this.currentRequest.onBestMove(bestMove);
        }
        if(!this.currentRequest.keepAlive){
          this.currentRequest = null;
        }
      }
    }

    async run(request){
      await this.boot();
      this.requestCounter += 1;
      this.currentRequest = {
        id: this.requestCounter,
        keepAlive: !!request.keepAlive,
        ...request,
      };

      this.worker.postMessage('stop');
      this.worker.postMessage('setoption name MultiPV value ' + (request.multiPv || this.options.defaultMultiPv || 1));
      if(request.skillLevel !== undefined){
        this.worker.postMessage('setoption name Skill Level value ' + request.skillLevel);
      }
      this.worker.postMessage('position fen ' + request.fen);
      this.worker.postMessage('go movetime ' + (request.movetime || 1500));
      this.setStatus(request.thinkingText || this.options.thinkingText || 'Engine: Thinking...');
      return this.currentRequest.id;
    }

    terminate(){
      if(this.worker) this.worker.terminate();
      this.worker = null;
      this.ready = false;
      this.currentRequest = null;
      this.readyPromise = null;
      this.resolveReady = null;
    }
  }

  class EngineManager {
    constructor(options){
      this.options = options || {};
      this.sourceUrls = this.options.sourceUrls || [
        'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.0/stockfish.js',
      ];
      this.contexts = new Map();
      this.workerScriptUrlPromise = null;
    }

    async getWorkerScriptUrl(){
      if(this.workerScriptUrlPromise) return this.workerScriptUrlPromise;

      this.workerScriptUrlPromise = (async () => {
        let lastError = null;
        for(const url of this.sourceUrls){
          try{
            const response = await fetch(url);
            const code = await response.text();
            return URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
          }catch(error){
            lastError = error;
          }
        }
        throw lastError || new Error('Unable to load Stockfish worker script.');
      })();

      return this.workerScriptUrlPromise;
    }

    getContext(name, options){
      if(this.contexts.has(name)) return this.contexts.get(name);
      const context = new ManagedEngineContext(this, name, options);
      this.contexts.set(name, context);
      return context;
    }

    async analyze(name, fen, options){
      const context = this.getContext(name, options);
      await context.run({
        fen,
        turn: options?.turn || fen.split(' ')[1],
        movetime: options?.movetime || 1500,
        multiPv: options?.multiPv || 3,
        skillLevel: options?.skillLevel,
        onInfo: options?.onInfo,
        onBestMove: options?.onBestMove,
        keepAlive: true,
        thinkingText: options?.thinkingText,
      });
      return context;
    }

    async bestMove(name, fen, options){
      const context = this.getContext(name, options);
      await context.run({
        fen,
        turn: options?.turn || fen.split(' ')[1],
        movetime: options?.movetime || 1500,
        multiPv: 1,
        skillLevel: options?.skillLevel,
        onBestMove: options?.onBestMove,
        onInfo: options?.onInfo,
        keepAlive: false,
        thinkingText: options?.thinkingText,
      });
      return context;
    }

    terminateAll(){
      this.contexts.forEach(context => context.terminate());
      this.contexts.clear();
    }
  }

  global.EngineManager = {
    create(options){
      return new EngineManager(options);
    },
  };
})(window);
