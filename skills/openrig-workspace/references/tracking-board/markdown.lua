-- Pandoc filter for board documents. The gfm reader keeps raw HTML even with -raw_html, so raw HTML becomes text here;
-- a link with any scheme but http(s) or mailto keeps only its text; an image becomes a link, so viewing loads nothing.
-- Code blocks lose their language class: no highlighting markup, on every pandoc version. Written as Markdown (export
-- --md) a block keeps its language when it is one plain word, so a repo still draws a mermaid block.
-- A fenced div (markdown.cjs turns fenced_divs on) is a question card when its class is question, question-multi or
-- question-text (the syntax Plannotator reads); any other div is unwrapped, so no id, class or attribute of the author's
-- reaches the page.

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
  local lang = el.classes[1]
  el.classes = {}
  if FORMAT:match("^gfm") and lang and lang:match("^[%w_+-]+$") then el.classes = { lang } end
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

-- ---- Question cards ----
-- Read here: the first line is the prompt; `- [ ] label`, `- [ ] label -- description` (em dash, en dash or " - ")
-- and `- [x]` for a settled choice; plain bullets are the choices when there is no task item; `Recommended:` naming a
-- label, else a `(recommended)` marker; `Answered: <who>, <date>` and, on a text question, `Answer: <text>`. Every other
-- line is context. The card is a div the page makes interactive; read without script, it is the prompt, the context
-- and the list of choices.
local KINDS = { ["question"] = "single", ["question-multi"] = "multi", ["question-text"] = "text" }
local OPEN, CHECKED, EM, EN = "\u{2610}", "\u{2612}", "\u{2014}", "\u{2013}"
local stringify = pandoc.utils.stringify
local ids = {}

-- A card id from its prompt, so a link to the card survives an edit elsewhere in the document.
local function cardId(text)
  local slug = text:lower():gsub("[^%w]+", "-"):gsub("^-+", ""):sub(1, 48):gsub("-+$", "")
  local id = "q-" .. (slug ~= "" and slug or "question")
  ids[id] = (ids[id] or 0) + 1
  return ids[id] > 1 and (id .. "-" .. ids[id]) or id
end

local function trim(s) return (s:gsub("^%s+", ""):gsub("%s+$", "")) end
local function norm(s) return (s:lower():gsub("%s+", " "):gsub("^ ", ""):gsub(" $", ""):gsub("[%.:;!]+$", "")) end
local function after(s) return trim(s:gsub("^[^:]*:", "", 1)) end

-- The lines of a paragraph, each a list of inlines.
local function lines(inlines)
  local out, cur = {}, pandoc.Inlines({})
  for _, el in ipairs(inlines) do
    if el.t == "SoftBreak" or el.t == "LineBreak" then out[#out + 1] = cur; cur = pandoc.Inlines({}) else cur:insert(el) end
  end
  out[#out + 1] = cur
  return out
end

-- "label -- description" at the first em dash, en dash or spaced hyphen.
local function split(text)
  local at, len
  for _, sep in ipairs({ " " .. EM .. " ", " " .. EN .. " ", " - " }) do
    local i = text:find(sep, 1, true)
    if i and (not at or i < at) then at, len = i, #sep end
  end
  if not at then return trim(text), "" end
  return trim(text:sub(1, at - 1)), trim(text:sub(at + len))
end

-- A choice from a list item's first line: {label, desc, settled, marked}. A bold name ending in ":" is the label of a
-- plain bullet (`- **Name:** prose`).
local function choice(text, settled, first)
  local label, desc
  if first and first.t == "Strong" then
    local name = stringify(first); local rest = text:sub(#name + 1)
    if name:match(":$") or rest:match("^%s*:") then label = trim((name:gsub(":$", ""))); desc = trim((rest:gsub("^%s*:%s*", ""))) end
  end
  if not label then label, desc = split(text) end
  local marked = false
  for _, pat in ipairs({ "%s*%(recommended%)%s*$", "%s*%[recommended%]%s*$", "^%s*%(recommended%)%s*", "^%s*%[recommended%]%s*" }) do
    local s, e = label:lower():find(pat)
    if s then label = trim(label:sub(1, s - 1) .. label:sub(e + 1)); marked = true; break end
  end
  if desc:lower() == "recommended" then desc = ""; marked = true end
  return { label = label, desc = desc, settled = settled, marked = marked }
end

-- Which choices a `Recommended:` line names: the whole label, or exactly one label followed by ":", "(" or a dash. On a
-- multi question it may list several, joined by ",", ";" or "and"; labels are matched from the start of the line, so a
-- comma inside a label (1,000) does not split it.
local function one(n, choices)
  local found = {}
  for i, c in ipairs(choices) do
    local l = norm(c.label); local rest = n:sub(#l + 1)
    if l ~= "" and (n == l or (n:sub(1, #l) == l and (rest:match("^%s*[:%(]") or rest:find("^%s*" .. EM) or rest:find("^%s*" .. EN) or rest:match("^%s+%-")))) then found[#found + 1] = i end
  end
  return #found == 1 and found[1] or nil
end

local function named(rec, choices, multi)
  local n, hits = norm(rec), {}
  local i = one(n, choices)
  if i then hits[i] = true; return hits end
  if not multi then return nil end
  local rest = n
  while rest ~= "" do
    local best
    for j, c in ipairs(choices) do
      local l = norm(c.label); local tail = rest:sub(#l + 1)
      if l ~= "" and rest:sub(1, #l) == l and (tail == "" or tail:match("^%s*[,;]") or tail:match("^%s+and%s")) and (not best or #l > #norm(choices[best].label)) then best = j end
    end
    if not best then break end
    hits[best] = true
    rest = rest:sub(#norm(choices[best].label) + 1):gsub("^%s*[,;]?%s*", ""):gsub("^and%s+", "")
  end
  if rest == "" and next(hits) then return hits end
  hits = {}
  for part in (n:gsub("%s+and%s+", ","):gsub(";", ",") .. ","):gmatch("([^,]*),") do
    local k = one(trim(part), choices); if k then hits[k] = true end
  end
  return next(hits) and hits or nil
end

local function card(blocks, kind)
  local prompt, ctx, lists, choices, rec, answered, answer = nil, {}, {}, {}, nil, nil, nil
  for _, b in ipairs(blocks) do
    if b.t == "Para" or b.t == "Plain" then
      local keep = {}
      for _, ln in ipairs(lines(b.content)) do
        local text = trim(stringify(ln)); local low = text:lower()
        if text == "" then
        elseif not prompt then prompt = ln
        elseif low:match("^recommend[a-z]*%s*:") and not rec then rec = after(text)
        elseif low:match("^answered%s*:") then answered = after(text)
        elseif low:match("^answer%s*:") then answer = after(text)
        else keep[#keep + 1] = ln end
      end
      if #keep > 0 then
        local inl = pandoc.Inlines({})
        for i, ln in ipairs(keep) do if i > 1 then inl:insert(pandoc.SoftBreak()) end; inl:extend(ln) end
        ctx[#ctx + 1] = pandoc.Para(inl)
      end
    elseif b.t == "BulletList" then
      lists[#lists + 1] = b; ctx[#ctx + 1] = b
    else
      ctx[#ctx + 1] = b
    end
  end
  if not prompt then return nil end
  -- Task items are the choices; with none, plain bullets are (except on a text question).
  local tasks = false
  for _, l in ipairs(lists) do for _, item in ipairs(l.content) do
    local m = item[1] and stringify(item[1]):sub(1, 3)
    if m == OPEN or m == CHECKED then tasks = true end
  end end
  if tasks or kind ~= "text" then
    local drop = {}
    for _, l in ipairs(lists) do
      local rest = {}
      for _, item in ipairs(l.content) do
        local first = item[1] and (item[1].t == "Plain" or item[1].t == "Para") and item[1] or nil
        local text = first and stringify(first) or ""
        local m = text:sub(1, 3)
        if m == OPEN or m == CHECKED then choices[#choices + 1] = choice(trim(text:sub(4)), m == CHECKED)
        elseif not tasks and first then choices[#choices + 1] = choice(trim(text), false, first.content[1])
        else rest[#rest + 1] = item end
      end
      if #rest == 0 then drop[l] = true else l.content = rest end
    end
    local kept = {}
    for _, b in ipairs(ctx) do if not drop[b] then kept[#kept + 1] = b end end
    ctx = kept
  end
  if #choices == 0 then kind = "text" end
  local recd = rec and named(rec, choices, kind == "multi")
  for i, c in ipairs(choices) do c.rec = recd and recd[i] or (not rec and c.marked) end
  if not rec and kind == "single" then
    local n = 0; for _, c in ipairs(choices) do if c.rec then n = n + 1 end end
    if n ~= 1 then for _, c in ipairs(choices) do c.rec = false end end
  end
  local settled = answer ~= nil
  for _, c in ipairs(choices) do settled = settled or c.settled end

  local out = { pandoc.Div({ pandoc.Para(prompt) }, pandoc.Attr("", { "qprompt" })) }
  if #ctx > 0 then out[#out + 1] = pandoc.Div(ctx, pandoc.Attr("", { "qctx" })) end
  if #choices > 0 then
    local items = {}
    for _, c in ipairs(choices) do
      local attrs = {}
      if c.rec then attrs[#attrs + 1] = { "data-rec", "1" } end
      if c.settled then attrs[#attrs + 1] = { "data-settled", "1" } end
      local inl = { pandoc.Span({ pandoc.Str(c.settled and CHECKED or OPEN) }, pandoc.Attr("", { "qbox" })), pandoc.Space(), pandoc.Span({ pandoc.Str(c.label) }, pandoc.Attr("", { "qlabel" })) }
      if c.desc ~= "" then inl[#inl + 1] = pandoc.Span({ pandoc.Str(" " .. EM .. " " .. c.desc) }, pandoc.Attr("", { "qdesc" })) end
      if c.rec then inl[#inl + 1] = pandoc.Span({ pandoc.Str(" (recommended)") }, pandoc.Attr("", { "qrec" })) end
      items[#items + 1] = { pandoc.Plain({ pandoc.Span(inl, pandoc.Attr("", { "qchoice" }, attrs)) }) }
    end
    out[#out + 1] = pandoc.Div({ pandoc.BulletList(items) }, pandoc.Attr("", { "qchoices" }))
  end
  if rec and not recd then out[#out + 1] = pandoc.Div({ pandoc.Para({ pandoc.Str("Recommended: " .. rec) }) }, pandoc.Attr("", { "qsuggest" })) end
  if answer then out[#out + 1] = pandoc.Div({ pandoc.Para({ pandoc.Str("Answer: " .. answer) }) }, pandoc.Attr("", { "qanswer" })) end
  if answered then out[#out + 1] = pandoc.Div({ pandoc.Para({ pandoc.Str("Answered: " .. answered) }) }, pandoc.Attr("", { "qwho" })) end
  -- Attributes hold only fixed words: every text of the card is element text, which pandoc escapes.
  local attrs = { { "data-kind", kind }, { "data-open", settled and "0" or "1" } }
  return pandoc.Div(out, pandoc.Attr(cardId(trim(stringify(prompt))), { "qcard" }, attrs))
end

function Div(el)
  for _, c in ipairs(el.classes) do
    if KINDS[c] then return card(el.content, KINDS[c]) or el.content end
  end
  return el.content
end
