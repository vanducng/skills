-- Pandoc filter for board documents. The gfm reader keeps raw HTML even with -raw_html, so raw HTML becomes text here;
-- a link with any scheme but http(s) or mailto keeps only its text; an image becomes a link, so viewing loads nothing.
-- Code blocks lose their language class: no highlighting markup, on every pandoc version.

local function safe(url)
  local flat = url:gsub("[%z\1-\32\127]", "")
  if flat:match("^[/\\][/\\]") then return false end
  local scheme = flat:match("^(%a[%w+.%-]*):")
  if not scheme then return true end
  scheme = scheme:lower()
  return scheme == "http" or scheme == "https" or scheme == "mailto"
end

function RawInline(el)
  return pandoc.Str(el.text)
end

function RawBlock(el)
  return pandoc.CodeBlock(el.text)
end

function CodeBlock(el)
  el.classes = {}
  return el
end

function Link(el)
  if not safe(el.target) then return el.content end
end

function Image(el)
  local label = pandoc.utils.stringify(el.caption)
  local text = pandoc.Str(label ~= "" and ("Image: " .. label) or "Image")
  if safe(el.src) then return pandoc.Link({ text }, el.src) end
  return text
end
