package pod

import android.media.AudioManager

class AudioFocus(private val playback: Playback) : AudioManager.OnAudioFocusChangeListener {
    override fun onAudioFocusChange(change: Int) {
        when (change) {
            AudioManager.AUDIOFOCUS_LOSS_TRANSIENT -> playback.onFocusLost()
            AudioManager.AUDIOFOCUS_GAIN -> playback.onFocusGained()
        }
    }
}
