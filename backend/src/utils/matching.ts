import type {
  CompanyProfile,
  RecommendedCompany,
} from '../types/company.js';

export function calculateMatch(
  myCompany: CompanyProfile,
  targetCompany: CompanyProfile,
): RecommendedCompany {
  const myOfferedIds = new Set(
    myCompany.offeredSkills.map((skill) => skill.id),
  );

  const myRequiredIds = new Set(
    myCompany.requiredSkills.map((skill) => skill.id),
  );

  const matchedOfferedSkills =
    targetCompany.offeredSkills
      .filter((skill) => myRequiredIds.has(skill.id))
      .map((skill) => skill.name);

  const matchedRequiredSkills =
    targetCompany.requiredSkills
      .filter((skill) => myOfferedIds.has(skill.id))
      .map((skill) => skill.name);

  const offeredScore =
    myCompany.requiredSkills.length > 0
      ? matchedOfferedSkills.length /
        myCompany.requiredSkills.length
      : 0;

  const requiredScore =
    targetCompany.requiredSkills.length > 0
      ? matchedRequiredSkills.length /
        targetCompany.requiredSkills.length
      : 0;

  const matchScore = Math.round(
    offeredScore * 50 + requiredScore * 50,
  );

  return {
    ...targetCompany,
    matchScore,
    matchedOfferedSkills,
    matchedRequiredSkills,
  };
}