use zed_extension_api as zed;

struct DotTemplateExtension;

impl zed::Extension for DotTemplateExtension {
    fn new() -> Self {
        DotTemplateExtension
    }
}

zed::register_extension!(DotTemplateExtension);
