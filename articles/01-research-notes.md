# Research Notes: AI-Generated Code Fails Differently Than Human Code

These notes support the first article. They are intentionally short so the LinkedIn article can cite selectively without becoming an academic survey.

## Claim: LLM-generated code has recurring bug patterns beyond syntax mistakes.

Source: Florian Tambon et al., “Bugs in Large Language Models Generated Code: An Empirical Study,” 2024.

Useful finding: the paper identifies ten bug patterns in LLM-generated code, including misinterpretations, missing corner cases, hallucinated objects, wrong attributes, incomplete generation, and prompt-biased code. This supports the article's focus on semantic drift and hidden invariant failures.

Link: https://huggingface.co/papers/2403.08937

## Claim: Generated code can be security-relevant even when it looks plausible.

Source: Hammond Pearce et al., “Asleep at the Keyboard? Assessing the Security of GitHub Copilot's Code Contributions,” 2022.

Useful finding: the authors evaluated Copilot on high-risk CWE scenarios and found a substantial portion of generated programs vulnerable. This supports the article's claim that clean-looking generated code still needs security review.

Link: https://arxiv.org/abs/2108.09293

## Claim: Security must be requested and validated explicitly.

Source: Amirali Sajadi et al., “Do LLMs consider security? an empirical study on responses to programming questions,” 2025.

Useful finding: the study found that LLMs often struggle to proactively warn users about vulnerabilities unless prompted with security-specific intent. This supports the reusable production review prompt.

Link: https://link.springer.com/article/10.1007/s10664-025-10658-6

## Claim: AI-generated tests can help but need validation.

Source: Zhiqiang Yuan et al., “No More Manual Tests? Evaluating and Improving ChatGPT for Unit Test Generation,” 2023.

Useful finding: ChatGPT-generated tests showed promise, but correctness issues remained. The article uses this to argue that the goal is executable invariant tests, not blind trust in generated validation.

Link: https://huggingface.co/papers/2305.04207

## Claim: AI repair should be paired with deterministic checks.

Source: Vladislav Belozerov, Peter J Barclay, and Ashkan Sami, “Secure coding with AI - from detection to repair,” 2026.

Useful finding: the study looks at secure coding with AI in the context of detection and repair rather than only toy code generation. This supports the article's position that AI can help, but the development workflow still needs explicit security validation.

Link: https://link.springer.com/article/10.1007/s10664-026-10812-8

## Claim: AI quality repairs still need behavior preservation checks.

Source: Rares Patcas and Simona Motogna, “An evaluation study of large language models for addressing code quality issues,” 2026.

Useful finding: the study evaluates LLM-generated fixes against static-analysis findings and behavioral preservation checks, reinforcing the need to evaluate generated repairs through static and dynamic validation.

Link: https://link.springer.com/article/10.1007/s10664-026-10858-8

## Claim: Secure development frameworks still apply to AI-assisted code.

Source: NIST SP 800-218, “Secure Software Development Framework (SSDF) Version 1.1,” 2022.

Useful finding: NIST frames secure software development as practices integrated into the SDLC to reduce vulnerabilities, mitigate impact, and address root causes. AI-generated code should pass through those same controls.

Link: https://csrc.nist.gov/pubs/sp/800/218/final
