-- The export filter, run after markdown.lua (board.cjs export). A settled question card becomes a row of a decisions
-- table (question, decision, date; who answered is left out), and cards next to each other share one table. An open card
-- is left as it is, so the export sees it and refuses. A link keeps its target only for http(s) and # anchors; any other
-- (another document, a file, mailto) keeps its text. Every table sits in a block that scrolls sideways on a narrow screen.
local stringify = pandoc.utils.stringify

local function has(el, cls)
  for _, c in ipairs(el.classes) do if c == cls then return true end end
  return false
end

local function row(card)
  local q, picks, answer, date = pandoc.Inlines({}), {}, "", ""
  for _, b in ipairs(card.content) do
    if b.t == "Div" and has(b, "qprompt") and b.content[1] then q = b.content[1].content
    elseif b.t == "Div" and has(b, "qchoices") then
      b:walk({ Span = function(s)
        if has(s, "qchoice") and s.attributes["data-settled"] == "1" then
          for _, x in ipairs(s.content) do if x.t == "Span" and has(x, "qlabel") then picks[#picks + 1] = stringify(x) end end
        end
      end })
    elseif b.t == "Div" and has(b, "qanswer") then answer = (stringify(b):gsub("^Answer:%s*", ""))
    elseif b.t == "Div" and has(b, "qwho") then date = stringify(b):match("(%d%d%d%d%-%d%d%-%d%d)") or "" end
  end
  local decision = table.concat(picks, ", ")
  if answer ~= "" then decision = decision ~= "" and (decision .. "; " .. answer) or answer end
  return { { pandoc.Plain(q) }, { pandoc.Plain({ pandoc.Str(decision) }) }, { pandoc.Plain({ pandoc.Str(date) }) } }
end

local function decisions(rows)
  local head = { { pandoc.Plain({ pandoc.Str("Question") }) }, { pandoc.Plain({ pandoc.Str("Decision") }) }, { pandoc.Plain({ pandoc.Str("Date") }) } }
  local t = pandoc.utils.from_simple_table(pandoc.SimpleTable({}, { pandoc.AlignDefault, pandoc.AlignDefault, pandoc.AlignDefault }, { 0, 0, 0 }, head, rows))
  t.attr = pandoc.Attr("", { "decisions" })
  return t
end

local function wide(t) return pandoc.Div({ t }, pandoc.Attr("", { "wide" })) end

-- Table runs before Blocks, so the decisions tables Blocks builds are wrapped where they are built.
function Table(el) return wide(el) end

function Blocks(blocks)
  local out, rows = pandoc.Blocks({}), {}
  local function flush() if #rows > 0 then out:insert(wide(decisions(rows))); rows = {} end end
  for _, b in ipairs(blocks) do
    if b.t == "Div" and has(b, "qcard") and b.attributes["data-open"] == "0" then rows[#rows + 1] = row(b)
    else flush(); out:insert(b) end
  end
  flush()
  return out
end

function Link(el)
  if el.target:match("^https?://") or el.target:match("^#") then return nil end
  return el.content
end
