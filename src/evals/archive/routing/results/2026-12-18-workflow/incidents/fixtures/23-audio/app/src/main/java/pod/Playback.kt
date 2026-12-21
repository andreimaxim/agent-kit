package pod

interface Player {
    fun pause()
    fun play()
}

class Playback(val local: Player, val streaming: Player) {
    var downloaded = false
    var playing = false
    private var resumeAfterCall = false
    private val active get() = if (downloaded) local else streaming

    fun play() {
        active.play()
        playing = true
    }

    fun onFocusLost() {
        resumeAfterCall = playing
        active.pause()
        playing = false
    }

    fun onFocusGained() {
        if (resumeAfterCall) {
            streaming.play()
            playing = true
            resumeAfterCall = false
        }
    }
}
