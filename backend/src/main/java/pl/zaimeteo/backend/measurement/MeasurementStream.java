package pl.zaimeteo.backend.measurement;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Component
public class MeasurementStream {

    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    public SseEmitter subscribe() {
        SseEmitter emitter = new SseEmitter(0L);
        emitter.onCompletion(() -> emitters.remove(emitter));
        emitters.add(emitter);
        return emitter;
    }

    public void publish(Long seriesId) {
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(seriesId);
            } catch (Exception e) {
                emitters.remove(emitter);
            }
        }
    }

}
