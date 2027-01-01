import { useState } from "react";
export default function useFileMethods({ send, busy }) {
  const [fileError, setFileError] = useState("");
  const [files, setFiles] = useState([]);
  const [text, setText] = useState("");
  async function handleSend() {
    if (busy || !text.trim()) return;
    const draft = text;
    let attachment;
    const [file] = files;
    if (file) {
      if (
        !file.size ||
        file.size > 32000 ||
        !/\.(txt|md|jsx?|tsx?|py|css|html|json|csv|log)$/i.test(file.name)
      )
        return setFileError("Select a nonempty text or code file under 32 KB.");
      try {
        attachment = { name: file.name, content: await file.text() };
      } catch {
        return setFileError("Could not read the selected file.");
      }
    }
    setFileError("");
    setText("");
    setFiles([]);
    // A failed conversation creation has no stored turn to retry. Preserve the draft.
    const submitted = await send(draft.trim(), undefined, false, attachment);
    if (!submitted) setText((current) => current || draft);
  }
  return {
    fileError,
    files,
    text,
    setText,
    handleSend,
    handleFileSelect: (event) => {
      setFileError("");
      setFiles([...event.target.files]);
      event.target.value = "";
    },
    removeFile: (name) => {
      setFileError("");
      return setFiles((current) =>
        current.filter((file) => file.name !== name),
      );
    },
  };
}
