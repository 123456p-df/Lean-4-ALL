import Std.Internal.UV.TCP

/- A fixed, trusted test fixture. Run with tests/isolation.mjs only. -/
def attempt (label : String) (action : IO Unit) : IO Unit := do
  try
    action
    IO.println s!"{label}:allowed"
  catch e => IO.println s!"{label}:blocked {e}"

def main (args : List String) : IO Unit := do
  let [marker, port] := args | throw <| IO.userError "marker and port required"
  let some port := port.toNat? | throw <| IO.userError "invalid test port"
  let some sysroot ← IO.getEnv "LEAN_SYSROOT" | throw <| IO.userError "missing Lean sysroot"
  attempt "read" do
    let contents ← IO.FS.readFile marker
    unless contents.startsWith "test" do throw <| IO.userError "missing marker data"
  attempt "write" do
    let handle ← IO.FS.Handle.mk marker .append
    handle.putStrLn "sample"
    handle.flush
  attempt "child" do
    let out ← IO.Process.output {cmd := sysroot ++ "/bin/lean", args := #["--version"]}
    if out.exitCode != 0 then throw <| IO.userError "child did not run"
  attempt "network" do
    let socket ← Std.Internal.UV.TCP.Socket.new
    let address := Std.Net.SocketAddress.v4 ⟨.ofParts 127 0 0 1, port.toUInt16⟩
    let result ← socket.connect address
    match result.result?.get with
    | some (.ok _) => pure ()
    | some (.error e) => throw e
    | _ => throw <| IO.userError "no connection result"
