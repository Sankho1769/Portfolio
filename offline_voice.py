from vosk import Model, KaldiRecognizer
import sounddevice as sd
import queue
import json
import pyttsx3
import time

# -----------------------------
# AUDIO QUEUE
# -----------------------------
q = queue.Queue()

# -----------------------------
# LOAD VOSK MODEL
# -----------------------------
model = Model(
    "vosk-model-en-us-0.22"
)

recognizer = KaldiRecognizer(
    model,
    16000
)

recognizer.SetWords(True)

# -----------------------------
# SINGLE SPEECH ENGINE
# -----------------------------
engine = pyttsx3.init()

engine.setProperty(
    'rate',
    150
)

engine.setProperty(
    'volume',
    1.0
)

voices = engine.getProperty(
    'voices'
)

if voices:
    engine.setProperty(
        'voice',
        voices[0].id
    )



# -----------------------------
# MICROPHONE CALLBACK
# -----------------------------
def callback(indata, frames, time_info, status):

    if status:
        print(status)

    q.put(bytes(indata))

# -----------------------------
# OFFLINE LISTEN
# -----------------------------
def listen_offline():

    global recognizer

    # RESET RECOGNIZER
    recognizer = KaldiRecognizer(
        model,
        16000
    )

    recognizer.SetWords(True)

    # CLEAR OLD AUDIO
    while not q.empty():
        q.get()

    with sd.RawInputStream(
        samplerate=16000,
        blocksize=2000,
        dtype='int16',
        channels=1,
        latency='low',
        callback=callback
    ):

        print("\nListening Offline...\n")

        final_sentence = ""
        last_partial = ""
        silence_counter = 0

        start_time = time.time()

        while True:

            data = q.get()

            # FINAL RESULT
            if recognizer.AcceptWaveform(data):

                result = json.loads(
                    recognizer.Result()
                )

                text = result.get(
                    "text",
                    ""
                ).strip()

                if text:

                    final_sentence += " " + text

                    silence_counter += 1

                    print(
                        "Recognized:",
                        final_sentence
                    )

                    # WAIT BEFORE RETURN
                    if silence_counter >= 4:

                        final_sentence = (
                            final_sentence
                            .strip()
                        )

                        if len(final_sentence) > 2:

                            print(
                                "\nFINAL:",
                                final_sentence,
                                "\n"
                            )

                            return final_sentence

            # PARTIAL RESULT
            else:

                partial = json.loads(
                    recognizer.PartialResult()
                )

                partial_text = partial.get(
                    "partial",
                    ""
                ).strip()

                if (
                    partial_text and
                    partial_text != last_partial
                ):

                    last_partial = partial_text

                    silence_counter = 0

                    print(
                        "Hearing:",
                        partial_text
                    )

            # TIMEOUT
            if time.time() - start_time > 7:

                final_sentence = (
                    final_sentence
                    .strip()
                )

                if len(final_sentence) > 2:

                    print(
                        "\nTIMEOUT FINAL:",
                        final_sentence,
                        "\n"
                    )

                    return final_sentence

                return ""

# -----------------------------
# OFFLINE SPEAK
# -----------------------------
def speak_offline(text):

    try:

        print(
            "\nSpeaking:",
            text,
            "\n"
        )

        engine = pyttsx3.init()

        engine.setProperty(
            'rate',
            150
        )

        engine.setProperty(
            'volume',
            1.0
        )

        voices = engine.getProperty(
            'voices'
        )

        if voices:

            engine.setProperty(
                'voice',
                voices[0].id
            )

        engine.say(text)

        engine.runAndWait()

        engine.stop()

    except Exception as e:

        print(
            "Speech Error:",
            e
        )