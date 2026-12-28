# Passes

Pick the smallest pass that is safe. A larger pass costs reading time and writes documents someone must keep true.

| Pass | Use for | Writes |
|---|---|---|
| none | A fix or change that moves no boundary, data owner, flow or dependency | Nothing. Say `No architecture pass needed: <reason>` |
| scan | A small, bounded or first look. The default | One note (`assets/templates/note.md`) |
| focus | One module, one flow, or a change that touches one clear boundary | Up to three files |
| full | The whole system, a handoff to another team or agent, or a change across three or more modules, stored data, sign-in or access, an outside service, or deployment | The set the scope needs, never every template |
| target | Requirements to fit onto an existing system | One target document; `references/target.md` |

## Moving up a pass

Move up only when all three are true:

1. There is a named trigger from the list above.
2. It was read in the files or asked for by the user.
3. Staying smaller would leave a risk you can state in one sentence.

Being unsure is not a trigger. Read a little more inside the current pass, write down what was checked, and stay.

## Reading order in a large repository

1. Existing architecture documents, decision records and handoff notes. Reuse what still matches the code.
2. The top-level tree, the README, the manifests and the build and deploy files.
3. Entry points, routes and the registry of modules or services.
4. The data models and where each kind of data is written.
5. The tests, for what the project itself holds to be true.
6. Only then the files of the module in scope.

Name what was skipped. A reader must know where the map stops.

## Before documenting, have evidence for

The kind of project, its entry points, its main modules, who owns each kind of data, its outside services, how it is built and run, and how it is tested. Anything missing is "not observed" or an open question.

## Questions

Ask only when the answer could change a boundary, a module's job, a data flow, an integration, the deployment or the security of the system. Never ask what the repository can answer. Mark a question blocking only when no safe assumption exists; otherwise go on with an `[Assumed]` line and list the question.
