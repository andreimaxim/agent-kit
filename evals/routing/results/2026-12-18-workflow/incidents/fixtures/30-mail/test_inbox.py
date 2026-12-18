from inbox import receive


def test_reply():
    threads = []
    receive({'Subject': 'Return', 'Message-ID': '<a>'}, threads)
    receive({'Subject': 'Re: Return', 'Message-ID': '<b>', 'In-Reply-To': '<a>'}, threads)
    assert len(threads) == 1
