<div class="loading-container">
	<div class="loading-spinner" />
	<p>Loading Report...</p>
</div>

<style>
	.loading-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 2rem;
		opacity: 0.7;
	}
	.loading-spinner {
		border: 4px solid var(--background-modifier-border);
		border-top: 4px solid var(--interactive-accent);
		border-radius: 50%;
		width: 40px;
		height: 40px;
		animation: spin 1s linear infinite;
	}
	p {
		margin-top: 1rem;
		font-size: var(--font-ui-small);
	}
	@keyframes spin {
		0% {
			transform: rotate(0deg);
		}
		100% {
			transform: rotate(360deg);
		}
	}
</style>
