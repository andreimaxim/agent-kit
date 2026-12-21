IMAGES := $(wildcard images/*.svg)
THUMBS := $(patsubst images/%.svg,public/thumbs/%.png,$(IMAGES))

.PHONY: site prepare
site: $(THUMBS)

prepare:
	mkdir -p public/thumbs

public/thumbs/%.png: images/%.svg prepare
	convert $< -thumbnail 160x160 $@
