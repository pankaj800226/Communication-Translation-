import type { JSX } from "react";

type SearchProps = {
  username: string;
  setUsername: React.Dispatch<React.SetStateAction<string>>;
  handleSearch: () => void;
};

const Search = ({
  username,
  setUsername,
  handleSearch,
}: SearchProps): JSX.Element => {
  return (
    <div className="search-box">
      <input
        type="text"
        placeholder="Enter GitHub username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSearch()}
      />
      <button onClick={handleSearch}>Search</button>
    </div>
  );
};

export default Search;
