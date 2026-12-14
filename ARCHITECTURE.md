# Architecture

The browser owns the editable document and a revision counter. A loopback service passes a bounded request to Lean. Lean elaborates a fresh document against fixed imports and reports diagnostics, goals, ranges, terms and declarations. Views consume a single accepted revision. Discard superseded results at the boundary.

Local drafts and progress belong to the browser. The service must not persist learner text. Keep verified observations separate from authored explanations.
