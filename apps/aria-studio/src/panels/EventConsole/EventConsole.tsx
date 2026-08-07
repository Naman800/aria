import { useState, useEffect, useRef } from 'react';
import { studioEventBus } from '../../core/runtime/StudioEventBus';
import { AriaStudioEvent } from '../../core/runtime/EventRegistry';
import { Play, Pause, Trash2, Filter } from 'lucide-react';

export function EventConsole() {
  const [events, setEvents] = useState<AriaStudioEvent[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [filter, setFilter] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial history
    setEvents(studioEventBus.getHistory());

    const unsub = studioEventBus.subscribeAll((evt) => {
      if (!isPaused) {
        setEvents((prev) => {
          const next = [...prev, evt];
          if (next.length > 1000) next.shift(); // Keep UI performant
          return next;
        });
      }
    });

    return () => unsub();
  }, [isPaused]);

  useEffect(() => {
    if (!isPaused && endRef.current) {
      endRef.current.scrollIntoView();
    }
  }, [events, isPaused]);

  const filteredEvents = events.filter(e => 
    !filter || e.type.includes(filter) || e.domain.includes(filter)
  );

  return (
    <div className="flex flex-col h-full bg-background font-mono text-xs">
      {/* Toolbar */}
      <div className="flex items-center px-2 py-1 bg-card border-b border-border/50 space-x-2">
        <button 
          onClick={() => setIsPaused(!isPaused)}
          className={`p-1 rounded hover:bg-accent flex items-center space-x-1 ${isPaused ? 'text-yellow-500' : 'text-green-500'}`}
        >
          {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
          <span>{isPaused ? 'Paused' : 'Recording'}</span>
        </button>
        <div className="w-px h-4 bg-border mx-1" />
        <button 
          onClick={() => setEvents([])}
          className="p-1 rounded hover:bg-accent text-muted-foreground flex items-center space-x-1"
        >
          <Trash2 className="w-3 h-3" />
          <span>Clear</span>
        </button>
        <div className="w-px h-4 bg-border mx-1" />
        <div className="flex items-center bg-background border border-border rounded px-2">
          <Filter className="w-3 h-3 text-muted-foreground mr-2" />
          <input 
            className="bg-transparent outline-none py-1 w-48 placeholder:text-muted-foreground" 
            placeholder="Filter events..." 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
      </div>
      
      {/* Event List */}
      <div className="flex-1 overflow-auto p-2 space-y-1 bg-black/20">
        {filteredEvents.map((evt, i) => (
          <div key={`${evt.id}-${i}`} className="flex items-start hover:bg-white/5 py-0.5 rounded px-1 group">
            <span className="text-muted-foreground w-20 shrink-0">
              {new Date(evt.timestamp).toISOString().split('T')[1].slice(0, 12)}
            </span>
            <span className={`w-40 shrink-0 font-bold ${evt.domain === 'runtime' ? 'text-primary' : 'text-blue-400'}`}>
              {evt.type}
            </span>
            <span className="text-muted-foreground truncate flex-1 opacity-70 group-hover:opacity-100 transition-opacity">
              {JSON.stringify(evt.payload)}
            </span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </div>
  );
}
