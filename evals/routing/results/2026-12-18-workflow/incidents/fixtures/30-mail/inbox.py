def subject_key(subject):
    return subject.lower().removeprefix('re:').strip()


def receive(message, conversations):
    parent = message.get('In-Reply-To')
    topic = subject_key(message['Subject'])
    for thread in conversations:
        if subject_key(thread[0]['Subject']) != topic:
            continue
        if any(m['Message-ID'] == parent for m in thread):
            thread.append(message)
            return
    conversations.append([message])
