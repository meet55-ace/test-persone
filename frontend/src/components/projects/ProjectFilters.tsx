"use client";

import { Search } from "lucide-react";

import "@/styles/project-filters.css";

type Props = {
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;

  status: string;
  setStatus: React.Dispatch<React.SetStateAction<string>>;

  owner: string;
  setOwner: React.Dispatch<React.SetStateAction<string>>;

  sort: string;
  setSort: React.Dispatch<React.SetStateAction<string>>;

  owners: string[];

  activeCount: number;
  deactivatedCount: number;
  completedCount: number;
};

export default function ProjectFilters({
  search,
  setSearch,
  status,
  setStatus,
  owner,
  setOwner,
  sort,
  setSort,
  owners,
  activeCount,
  deactivatedCount,
  completedCount,
}: Props) {
  return (
    <div className="project-filters">
      <div className="project-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />
      </div>

      <select
        value={status}
        onChange={(event) =>
          setStatus(event.target.value)
        }
      >
        <option value="">
          All Status (
          {activeCount +
            deactivatedCount +
            completedCount}
          )
        </option>

        <option value="active">
          Active ({activeCount})
        </option>

        <option value="deactivated">
          Deactivated ({deactivatedCount})
        </option>

        <option value="completed">
          Completed ({completedCount})
        </option>
      </select>

      <select
        value={owner}
        onChange={(event) =>
          setOwner(event.target.value)
        }
      >
        <option value="">
          All Owners
        </option>

        {owners.map((ownerName) => (
          <option
            key={ownerName}
            value={ownerName}
          >
            {ownerName}
          </option>
        ))}
      </select>

      <select
        value={sort}
        onChange={(event) =>
          setSort(event.target.value)
        }
      >
        <option value="latest">
          Latest
        </option>

        <option value="oldest">
          Oldest
        </option>

        <option value="az">
          A - Z
        </option>

        <option value="za">
          Z - A
        </option>
      </select>
    </div>
  );
}