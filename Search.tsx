import { useEffect, useState } from "react";

type SearchResult = {
  title: string;
};

function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);

  useEffect(() => {
    fetch(`/api/search?q=${query}`)
      .then(res => res.json())
      .then(setResults);
  }, [query]);

  return (
    <>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <ul>
        {results.map((r, i) => <li key={i}>{r.title}</li>)}
      </ul>
    </>
  );
}

export default Search;
